#include <pybind11/pybind11.h>
#include <pybind11/stl.h> // Auto-converts C++ vectors, lists, and maps to Python!
#include "../include/order_book.h"

namespace py = pybind11;

// The module name MUST match the compiled file name (fast_lob)
PYBIND11_MODULE(fast_lob, m) {
    m.doc() = "High-Frequency Limit Order Book C++ Engine";

    // 1. Expose the Side Enum
    py::enum_<Side>(m, "Side")
        .value("BUY", Side::BUY)
        .value("SELL", Side::SELL)
        .export_values();

    // 2. Expose the Order Struct
    py::class_<Order>(m, "Order")
        .def(py::init<uint64_t, uint64_t, uint32_t, Side, uint64_t>(),
             py::arg("id"), py::arg("price"), py::arg("quantity"), 
             py::arg("side"), py::arg("timestamp"));

    // 3. Expose the OrderBook Class
    py::class_<OrderBook>(m, "OrderBook")
        .def(py::init<>()) // Constructor
        .def("process_order", &OrderBook::process_order, "Process a new order")
        .def("cancel_order", &OrderBook::cancel_order, "Cancel an existing order by ID")
        .def("get_bids", &OrderBook::get_bids, "Get current bid depth map")
        .def("get_asks", &OrderBook::get_asks, "Get current ask depth map");
}