#pragma once
#include <iostream>
#include <fstream>
#include <string>
#include <mutex>
#include <chrono>

class Logger {
private:
    std::ofstream log_file;
    std::mutex log_mutex;

    Logger() {
        // Corrected path: Assumes execution from the LOB-RLtrading root
        log_file.open("logs/engine.log", std::ios::out | std::ios::app);
        if (!log_file.is_open()) {
            std::cerr << "Failed to open log file at logs/engine.log!" << std::endl;
        }
    }

public:
    static Logger& get_instance() {
        static Logger instance;
        return instance;
    }

    void log(const std::string& message) {
        std::lock_guard<std::mutex> lock(log_mutex);
        
        auto now = std::chrono::system_clock::now();
        auto time = std::chrono::system_clock::to_time_t(now);
        
        // Remove trailing newline from ctime
        std::string time_str = std::ctime(&time);
        time_str.pop_back();

        if (log_file.is_open()) {
            log_file << "[" << time_str << "] " << message << "\n";
            log_file.flush(); // Ensure intermediate logs are written immediately
        }
    }
};

// Macro for cleaner syntax in the rest of the codebase
#define LOG(msg) Logger::get_instance().log(msg)