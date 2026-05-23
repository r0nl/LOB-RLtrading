# test.py
import fast_lob

# Initialize the blazing-fast C++ engine!
engine = fast_lob.OrderBook()

# Create and process a buy order
order = fast_lob.Order(1, 100, 50, fast_lob.Side.BUY, 123456789)
engine.process_order(order)

print("Bids Snapshot:", engine.get_bids())