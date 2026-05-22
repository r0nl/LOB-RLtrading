#pragma once
#include <cstdint>

enum class Side {
    BUY,
    SELL
};

struct Order {
    uint64_t id;
    uint64_t price;
    uint32_t quantity;
    Side side;
    uint64_t timestamp;

    Order(uint64_t id, uint64_t price, uint32_t qty, Side side, uint64_t ts)
        : id(id), price(price), quantity(qty), side(side), timestamp(ts) {}
};