#include "parser.h"

#include <iostream>
#include <string_view>

int main(int argc, char** argv) {
    if (argc != 3) {
        std::cerr << "Usage: pratt_eval \"EXPR\" \"/,*,+,-\"\n";
        return 2;
    }

    try {
        const std::string_view expression = argv[1];
        // The parser supports grouping, but puzzles only allow precedence changes.
        if (expression.find_first_of("()") != std::string_view::npos) {
            std::cerr << "Error: Parentheses are not allowed in puzzles.\n";
            return 1;
        }

        const auto tokens = tokenize(expression);
        Parser parser(tokens, argv[2]);
        std::cout << parser.parseExpression().toString() << '\n';
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "Error: " << error.what() << '\n';
        return 1;
    }
}
