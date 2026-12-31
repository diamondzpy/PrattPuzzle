#pragma once

#include <cstdint>
#include <string_view>
#include <vector>

enum class TokenType {
    Number,
    Operator,
    LParen,
    RParen,
    End
};

struct Token {
    TokenType type;
    char op = 0;
    std::int64_t number = 0;
};

inline constexpr std::string_view OPS = "+-*/";

inline bool isOperatorChar(char c) {
    return OPS.find(c) != std::string_view::npos;
}

std::vector<Token> tokenize(std::string_view expression);
