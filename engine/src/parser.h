#pragma once

#include "rational.h"
#include "tokenizer.h"

#include <string_view>
#include <vector>

struct Rules {
    std::string_view order;  // High to low. '=' ties the adjacent operators.
    std::string_view colors;
    std::string_view ampersand;
    std::string_view diamond;
    bool right = false;

    int power(const Token& token) const;
};

class Parser {
public:
    Parser(const std::vector<Token>& tokens, Rules rules,
           const Rational* a = nullptr, const Rational* b = nullptr)
        : tokens(tokens), rules(rules), a(a), b(b) {}
    Rational parseExpression();

private:
    const std::vector<Token>& tokens;
    Rules rules;
    const Rational* a;
    const Rational* b;
    std::size_t pos = 0;

    Rational parseExpr(int minBindingPower);
    Rational parsePrefix();
    Rational apply(char op, const Rational& lhs, const Rational& rhs) const;
};
