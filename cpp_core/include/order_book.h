#pragma once
#include "price_level.h"
#include "logger.h"
#include <map>
#include <unordered_map>
#include <string>
#include <algorithm> // for std::min

class OrderBook {
private:
    std::map<uint64_t, PriceLevel, std::greater<uint64_t>> bids;
    std::map<uint64_t, PriceLevel, std::less<uint64_t>> asks;
    std::unordered_map<uint64_t, std::list<Order>::iterator> order_map;

    // Renamed from Day 1. This just parks the order if it can't be matched.
    void insert_into_book(const Order& order) {
        if (order.side == Side::BUY) {
            auto it = bids[order.price].add_order(order);
            order_map[order.id] = it;
        } else {
            auto it = asks[order.price].add_order(order);
            order_map[order.id] = it;
        }
        
        LOG("ADDED TO BOOK: Order " + std::to_string(order.id) + 
            " | Price: " + std::to_string(order.price) + 
            " | Remainder Qty: " + std::to_string(order.quantity));
    }

public:
    OrderBook() {
        LOG("OrderBook initialized successfully.");
    }

    // NEW: The core matching logic
    void process_order(Order order) { // Pass by value so we can modify the quantity safely
        LOG("RECEIVED: Order " + std::to_string(order.id) + 
            " | Side: " + (order.side == Side::BUY ? "BUY" : "SELL") +
            " | Price: " + std::to_string(order.price) + 
            " | Qty: " + std::to_string(order.quantity));

        if (order.side == Side::BUY) {
            // Keep matching as long as we need shares AND there are sellers
            while (order.quantity > 0 && !asks.empty()) {
                auto best_ask = asks.begin(); // Lowest price seller
                
                // If the lowest seller wants more than our buyer is willing to pay, stop matching.
                if (best_ask->first > order.price) break; 

                PriceLevel& level = best_ask->second;
                auto& queue = level.orders;

                while (order.quantity > 0 && !queue.empty()) {
                    auto match_it = queue.begin(); // First person in line at this price
                    uint32_t fill_qty = std::min(order.quantity, match_it->quantity);

                    LOG("TRADE: Buyer " + std::to_string(order.id) + 
                        " bought " + std::to_string(fill_qty) + 
                        " from Seller " + std::to_string(match_it->id) + 
                        " at Price " + std::to_string(best_ask->first));

                    // Deduct the traded amounts
                    order.quantity -= fill_qty;
                    match_it->quantity -= fill_qty;
                    level.total_volume -= fill_qty;

                    // If the seller's order is completely filled, remove them from the queue
                    if (match_it->quantity == 0) {
                        order_map.erase(match_it->id);
                        queue.pop_front();
                    }
                }
                // If this price level is empty, remove the whole level
                if (queue.empty()) asks.erase(best_ask);
            }
        } 
        else {
            // SELL ORDER LOGIC (Symmetrical to BUY)
            while (order.quantity > 0 && !bids.empty()) {
                auto best_bid = bids.begin(); // Highest price buyer
                
                if (best_bid->first < order.price) break; // Best buyer is paying too little

                PriceLevel& level = best_bid->second;
                auto& queue = level.orders;

                while (order.quantity > 0 && !queue.empty()) {
                    auto match_it = queue.begin(); 
                    uint32_t fill_qty = std::min(order.quantity, match_it->quantity);

                    LOG("TRADE: Seller " + std::to_string(order.id) + 
                        " sold " + std::to_string(fill_qty) + 
                        " to Buyer " + std::to_string(match_it->id) + 
                        " at Price " + std::to_string(best_bid->first));

                    order.quantity -= fill_qty;
                    match_it->quantity -= fill_qty;
                    level.total_volume -= fill_qty;

                    if (match_it->quantity == 0) {
                        order_map.erase(match_it->id);
                        queue.pop_front();
                    }
                }
                if (queue.empty()) bids.erase(best_bid);
            }
        }

        // If the order wasn't fully matched, the rest goes into the order book queue
        if (order.quantity > 0) {
            insert_into_book(order);
        }
    }

    void cancel_order(uint64_t order_id) {
        auto map_it = order_map.find(order_id);
        if (map_it != order_map.end()) {
            auto list_it = map_it->second;
            uint64_t price = list_it->price;
            
            if (list_it->side == Side::BUY) {
                bids[price].remove_order(list_it);
                if (bids[price].orders.empty()) bids.erase(price);
            } else {
                asks[price].remove_order(list_it);
                if (asks[price].orders.empty()) asks.erase(price);
            }
            
            order_map.erase(map_it);
            LOG("Cancelled Order ID: " + std::to_string(order_id));
        }
    }

    // Returns a map of Price -> Total Volume at that price
    std::map<uint64_t, uint64_t> get_bids() {
        std::map<uint64_t, uint64_t> snapshot;
        for (const auto& [price, level] : bids) {
            snapshot[price] = level.total_volume;
        }
        return snapshot;
    }

    std::map<uint64_t, uint64_t> get_asks() {
        std::map<uint64_t, uint64_t> snapshot;
        for (const auto& [price, level] : asks) {
            snapshot[price] = level.total_volume;
        }
        return snapshot;
    }
};