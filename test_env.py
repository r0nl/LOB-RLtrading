from python_env.lob_env import LOBTradingEnv

env = LOBTradingEnv()
obs, infos = env.reset()

print("Initial Observation (Primary Agent):", obs["primary_agent"])

# Give everyone a random action
actions = {
    "primary_agent": 1, # Market Buy
    "secondary_agent": 2, # Market Sell
    "predator": 0 # Hold
}

obs, rewards, terms, truncs, infos = env.step(actions)
print("Rewards after Step 1:", rewards)