from setuptools import setup
from pybind11.setup_helpers import Pybind11Extension, build_ext

# Define the C++ extension module
ext_modules = [
    Pybind11Extension(
        "fast_lob",                         # The name of the module in Python
        ["cpp_core/src/bindings.cpp"],      # The source file we want to compile
        cxx_std=17,                         # We require C++17 for structured bindings
    ),
]

setup(
    name="fast_lob",
    version="1.0",
    description="High-Frequency Limit Order Book C++ Engine",
    ext_modules=ext_modules,
    cmdclass={"build_ext": build_ext},      # Tells setup to use Pybind11's compiler logic
)