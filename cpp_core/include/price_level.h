#pragma once
#include "order.h"
#include <list>
#include <cstdint>

class PriceLevel {
public:
    std::list<Order> orders;
    uint64_t total_volume;

    PriceLevel() : total_volume(0) {}

    // Returns an iterator so we can store its exact memory location in a hash map later
    std::list<Order>::iterator add_order(const Order& order) {
        orders.push_back(order);
        total_volume += order.quantity;
        return std::prev(orders.end());
    }

    void remove_order(std::list<Order>::iterator it) {
        total_volume -= it->quantity;
        orders.erase(it);
    }
};