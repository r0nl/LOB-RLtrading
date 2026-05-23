cmake_minimum_required(VERSION 3.15)
project(marl_trading_engine)

set(CMAKE_CXX_STANDARD 17)

# Ask Python where Pybind11's official CMake config is located
execute_process(
    COMMAND python -c "import pybind11; print(pybind11.get_cmake_dir())"
    OUTPUT_VARIABLE pybind11_DIR
    OUTPUT_STRIP_TRAILING_WHITESPACE
)

# Load Pybind11's official CMake tools
find_package(pybind11 REQUIRED CONFIG PATHS ${pybind11_DIR})

# Let Pybind11 create the module, link Python libraries, and set the .pyd extension automatically!
pybind11_add_module(fast_lob cpp_core/src/bindings.cpp)

# Point to our header files
target_include_directories(fast_lob PRIVATE cpp_core/include)

# Pack MinGW standard libraries directly into the module so Windows doesn't lose them
if(MINGW)
    target_link_options(fast_lob PRIVATE "-static" "-static-libgcc" "-static-libstdc++")
endif()