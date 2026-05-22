#pragma once
#include "price_level.h"
#include "logger.h"
#include <map>
#include <unordered_map>
#include <string>

class OrderBook {
private:
    // Red-Black trees to keep prices sorted. 
    // Bids (highest price first -> std::greater)
    std::map<uint64_t, PriceLevel, std::greater<uint64_t>> bids;
    // Asks (lowest price first -> std::less)
    std::map<uint64_t, PriceLevel, std::less<uint64_t>> asks;

    // Hash map for O(1) order lookup and cancellation
    std::unordered_map<uint64_t, std::list<Order>::iterator> order_map;

public:
    OrderBook() {
        LOG("OrderBook initialized successfully.");
    }

    void add_order(const Order& order) {
        if (order.side == Side::BUY) {
            auto it = bids[order.price].add_order(order);
            order_map[order.id] = it;
        } else {
            auto it = asks[order.price].add_order(order);
            order_map[order.id] = it;
        }
        
        LOG("Added Order ID: " + std::to_string(order.id) + 
            " | Side: " + (order.side == Side::BUY ? "BUY" : "SELL") + 
            " | Price: " + std::to_string(order.price) + 
            " | Qty: " + std::to_string(order.quantity));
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
};