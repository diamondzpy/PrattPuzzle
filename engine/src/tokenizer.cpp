#include "tokenizer.h"

#include <cctype>
#include <charconv>
#include <stdexcept>
#include <string>

std::vector<Token> tokenize(std::string_view expression, std::string_view paint) {
    std::vector<Token> tokens;
    tokens.reserve(expression.size() + 1);

    const bool colored = !paint.empty();
    while (!expression.empty()) {
        const char c = expression.front();
        if (std::isdigit(static_cast<unsigned char>(c))) {
            std::int64_t value;
            const char* start = expression.data();
            const auto [end, error] = std::from_chars(start, start + expression.size(), value);
            if (error != std::errc{}) throw std::runtime_error("Integer out of range.");
            tokens.push_back({TokenType::Number, 0, value});
            expression.remove_prefix(static_cast<std::size_t>(end - start));
            continue;
        }

        expression.remove_prefix(1);
        if (std::isspace(static_cast<unsigned char>(c))) continue;
        if (OPS.find(c) != OPS.npos) {
            char color = 0;
            if (colored) {
                if (paint.empty()) throw std::runtime_error("Missing operator color.");
                color = paint.front();
                paint.remove_prefix(1);
            }
            tokens.push_back({TokenType::Operator, c, 0, color});
        } else if (c == 'a' || c == 'b') {
            tokens.push_back({TokenType::Variable, c});
        } else if (c == '~' || c == '|') {
            tokens.push_back({TokenType::Prefix, c});
        } else if (c == '!') {
            tokens.push_back({TokenType::Factorial});
        } else if (c == '(') {
            tokens.push_back({TokenType::LParen});
        } else if (c == ')') {
            tokens.push_back({TokenType::RParen});
        } else {
            throw std::runtime_error(std::string("Unexpected character: ") + c);
        }
    }

    if (!paint.empty()) throw std::runtime_error("Too many operator colors.");
    tokens.push_back({TokenType::End});
    return tokens;
}
