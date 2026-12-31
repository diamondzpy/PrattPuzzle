#pragma once

#include <cstdint>
#include <string_view>
#include <vector>

enum class TokenType { Number, Operator, LParen, RParen, Variable, Prefix, Factorial, End };

struct Token {
    TokenType type;
    char op = 0;
    std::int64_t number = 0;
    char color = 0;
};

inline constexpr std::string_view OPS = "+-*/%&@";

std::vector<Token> tokenize(std::string_view expression, std::string_view paint = {});
