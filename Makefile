# ============================================================
# LibDiscovery – Makefile
# B.Tech 4th Semester – Data Structures Project
# ============================================================

CXX     = g++
CXXFLAGS = -std=c++17 -Wall -Wextra -O2
TARGET  = libdiscovery
SRC     = src/Library.cpp
INCLUDE = -Iinclude

all: $(TARGET)
	@echo "✅ Build successful! Run: ./$(TARGET)"

$(TARGET): $(SRC)
	$(CXX) $(CXXFLAGS) $(INCLUDE) -o $(TARGET) $(SRC)

run: $(TARGET)
	./$(TARGET)

clean:
	rm -f $(TARGET)

.PHONY: all run clean
