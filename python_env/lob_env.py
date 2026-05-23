import functools
import numpy as np
import gymnasium as gym
from pettingzoo import ParallelEnv
import fast_lob
import time
import random

class LOBTradingEnv(ParallelEnv):
    metadata = {"render_modes": ["human"], "name": "lob_trading_v0"}

    def __init__(self):
        # 1. Define our competing agents
        self.possible_agents = ["primary_agent", "secondary_agent", "predator"]
        self.agents = self.possible_agents.copy()
        
        # 2. Initialize the fast C++ engine
        self.engine = fast_lob.OrderBook()
        
        # Track agent money and inventory (shares held)
        self.inventory = {a: 0 for a in self.agents}
        self.cash = {a: 100000.0 for a in self.agents} # Start with $100k
        
        self.order_counter = 1000 # Unique IDs for C++ engine
        self.timestep = 0

    @functools.lru_cache(maxsize=None)
    def observation_space(self, agent):
        # The AI needs to "see" the order book.
        # We will feed it a flat array of 20 numbers: 
        # [Top 5 Bid Prices, Top 5 Bid Volumes, Top 5 Ask Prices, Top 5 Ask Volumes]
        return gym.spaces.Box(low=0, high=np.inf, shape=(20,), dtype=np.float32)

    @functools.lru_cache(maxsize=None)
    def action_space(self, agent):
        # The AI can choose 1 of 5 actions:
        # 0: Do Nothing
        # 1: Market Buy 100 shares
        # 2: Market Sell 100 shares
        # 3: Limit Buy 100 shares (at best bid)
        # 4: Limit Sell 100 shares (at best ask)
        return gym.spaces.Discrete(5)

    def _get_obs(self):
        # Extract the raw maps from the C++ engine
        bids = self.engine.get_bids()
        asks = self.engine.get_asks()
        
        # Helper to grab the top 5 levels
        def get_top_n(book_map, n, reverse=False):
            sorted_keys = sorted(book_map.keys(), reverse=reverse)
            prices = [sorted_keys[i] if i < len(sorted_keys) else 0 for i in range(n)]
            volumes = [book_map[p] if p != 0 else 0 for p in prices]
            return prices, volumes

        # Highest 5 bids (buyers)
        bid_px, bid_vol = get_top_n(bids, 5, reverse=True) 
        # Lowest 5 asks (sellers)
        ask_px, ask_vol = get_top_n(asks, 5, reverse=False)

        # Flatten into a single 20-element array for the neural network
        obs_array = np.array(bid_px + bid_vol + ask_px + ask_vol, dtype=np.float32)
        return {agent: obs_array for agent in self.agents}

    def reset(self, seed=None, options=None):
        self.agents = self.possible_agents.copy()
        self.engine = fast_lob.OrderBook() # Wipe the C++ memory clean
        self.inventory = {a: 0 for a in self.agents}
        self.cash = {a: 100000.0 for a in self.agents}
        self.timestep = 0
        
        # Inject some initial noise to create a starting Bid-Ask spread
        self._inject_noise()
        
        return self._get_obs(), {a: {} for a in self.agents}

    def step(self, actions):
        rewards = {a: 0.0 for a in self.agents}
        
        # 1. Background Noise: Simulate retail traders adding/removing random orders
        self._inject_noise()

        # 2. Process Agent Actions
        for agent, action in actions.items():
            best_bid = max(self.engine.get_bids().keys(), default=100)
            best_ask = min(self.engine.get_asks().keys(), default=102)
            
            if action == 1: # Market Buy (Cross the spread to sellers)
                self.order_counter += 1
                o = fast_lob.Order(self.order_counter, best_ask + 10, 100, fast_lob.Side.BUY, time.time_ns())
                self.engine.process_order(o)
                self.inventory[agent] += 100
                self.cash[agent] -= (best_ask * 100) # Pay cash
                
            elif action == 2: # Market Sell (Cross the spread to buyers)
                self.order_counter += 1
                o = fast_lob.Order(self.order_counter, best_bid - 10, 100, fast_lob.Side.SELL, time.time_ns())
                self.engine.process_order(o)
                self.inventory[agent] -= 100
                self.cash[agent] += (best_bid * 100) # Receive cash
                
            elif action == 3: # Limit Buy
                self.order_counter += 1
                o = fast_lob.Order(self.order_counter, best_bid, 100, fast_lob.Side.BUY, time.time_ns())
                self.engine.process_order(o)
                
            elif action == 4: # Limit Sell
                self.order_counter += 1
                o = fast_lob.Order(self.order_counter, best_ask, 100, fast_lob.Side.SELL, time.time_ns())
                self.engine.process_order(o)

            # 3. Calculate Reward: Unrealized PnL (Cash + Value of inventory)
            mid_price = (best_bid + best_ask) / 2
            portfolio_value = self.cash[agent] + (self.inventory[agent] * mid_price)
            
            # The agent is rewarded for increasing their total portfolio value above $100k
            rewards[agent] = portfolio_value - 100000.0

        self.timestep += 1
        
        # Stop after 1000 steps (1 trading day)
        terminations = {a: False for a in self.agents}
        truncations = {a: self.timestep >= 1000 for a in self.agents}
        
        if all(truncations.values()):
            self.agents = [] # PettingZoo requires this when episode ends

        return self._get_obs(), rewards, terminations, truncations, {a: {} for a in self.agents}

    def _inject_noise(self):
        # Simple noise: 50% chance to place a random buy, 50% for random sell
        self.order_counter += 1
        is_buy = random.choice([True, False])
        
        if is_buy:
            price = random.randint(95, 101)
            o = fast_lob.Order(self.order_counter, price, random.randint(10, 50), fast_lob.Side.BUY, time.time_ns())
        else:
            price = random.randint(100, 106)
            o = fast_lob.Order(self.order_counter, price, random.randint(10, 50), fast_lob.Side.SELL, time.time_ns())
            
        self.engine.process_order(o)