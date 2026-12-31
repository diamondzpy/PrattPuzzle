#include "parser.h"

#include <array>
#include <iostream>
#include <stdexcept>
#include <string>

// A batch contains one independent board per line. Only the catalog compiler
// produces these records. Invalid math is playable, malformed levels fail fast.
static void runBatch() {
    std::string line;
    while (std::getline(std::cin, line)) {
        std::array<std::string_view, 7> fields;
        std::string_view rest(line);
        for (auto& field : fields) {
            const auto end = rest.find('\t');
            field = rest.substr(0, end);
            rest.remove_prefix(end == rest.npos ? rest.size() : end + 1);
        }
        const auto [expression, order, paint, colors, amp, diamond, direction] = fields;
        const auto tokens = tokenize(expression, paint);
        const Rules rules{order, colors, amp, diamond, direction == "R"};
        try {
            std::cout << Parser(tokens, rules).parseExpression().toString() << '\n';
        } catch (const std::domain_error&) {
            std::cout << "Undefined\n";
        } catch (const std::overflow_error&) {
            std::cout << "Undefined\n";
        }
    }
}

int main(int argc, char** argv) {
    try {
        if (argc == 2 && std::string_view(argv[1]) == "--batch") {
            runBatch();
            return 0;
        }
        if (argc != 3) {
            std::cerr << "Usage: pratt_eval \"EXPR\" \"/,*,+,-\" or pratt_eval --batch\n";
            return 2;
        }
        const std::string_view expression = argv[1];
        const std::string_view csv = argv[2];
        if (expression.find_first_of("()") != expression.npos) {
            throw std::runtime_error("Parentheses require a grouping level.");
        }
        std::string order;
        for (std::size_t i = 0; i < csv.size(); ++i) {
            if (i % 2 == 1 && csv[i] == ',') continue;
            if (i % 2 || OPS.find(csv[i]) == OPS.npos || order.find(csv[i]) != order.npos) {
                throw std::runtime_error("Invalid precedence list.");
            }
            order += csv[i];
        }
        if (csv.size() % 2 == 0 || order.find_first_not_of("+-*/%") != order.npos ||
            (order.size() != 4 && order.size() != 5 && order != "+-" && order != "-+")) {
            throw std::runtime_error("Invalid precedence list.");
        }
        const auto tokens = tokenize(expression);
        std::cout << Parser(tokens, {order, {}, {}, {}}).parseExpression().toString() << '\n';
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "Error: " << error.what() << '\n';
        return 1;
    }
}
