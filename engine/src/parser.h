#pragma once

#include "rational.h"
#include "tokenizer.h"

#include <array>
#include <string_view>
#include <vector>

class Parser {
public:
    Parser(const std::vector<Token>& tokens, std::string_view orderCsv);
    Rational parseExpression();

private:
    const std::vector<Token>& tokens;
    std::size_t pos = 0;
    std::array<int, OPS.size()> precedence{};

    Rational parseExpr(int minBindingPower);
    Rational parsePrefix();
};
