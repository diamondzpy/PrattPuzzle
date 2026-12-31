#include "parser.h"

#include <stdexcept>

namespace {
Rational apply(char op, const Rational& lhs, const Rational& rhs) {
    switch (op) {
        case '+': return lhs + rhs;
        case '-': return lhs - rhs;
        case '*': return lhs * rhs;
        case '/': return lhs / rhs;
        default: throw std::runtime_error("Unknown operator.");
    }
}
} // namespace

Parser::Parser(const std::vector<Token>& tokens, std::string_view orderCsv)
    : tokens(tokens) {
    if (orderCsv.size() != 2 * OPS.size() - 1) {
        throw std::runtime_error("Precedence list must include exactly 4 operators: +,-,*,/.");
    }

    for (std::size_t i = 0; i < OPS.size(); ++i) {
        if (i > 0 && orderCsv[2 * i - 1] != ',') {
            throw std::runtime_error("Expected a comma between operators.");
        }
        const auto index = OPS.find(orderCsv[2 * i]);
        if (index == OPS.npos) throw std::runtime_error("Invalid operator in precedence list.");
        if (precedence[index]) throw std::runtime_error("Duplicate operator in precedence list.");
        precedence[index] = static_cast<int>(OPS.size() - i);
    }
}

Rational Parser::parsePrefix() {
    const auto& token = tokens.at(pos++);
    if (token.type == TokenType::Number) {
        return {token.number, 1};
    }
    if (token.type == TokenType::LParen) {
        auto inside = parseExpr(0);
        if (tokens.at(pos++).type != TokenType::RParen) {
            throw std::runtime_error("Missing ')'.");
        }
        return inside;
    }
    throw std::runtime_error("Expected a number or '('.");
}

Rational Parser::parseExpr(int minBindingPower) {
    auto lhs = parsePrefix();
    while (tokens.at(pos).type == TokenType::Operator) {
        const char op = tokens[pos].op;
        const int power = precedence.at(OPS.find(op));
        if (power < minBindingPower) break;
        ++pos;

        // Equal-precedence operators bind to the left. Evaluate each pair as we parse.
        const auto rhs = parseExpr(power + 1);
        lhs = apply(op, lhs, rhs);
    }
    return lhs;
}

Rational Parser::parseExpression() {
    const auto result = parseExpr(0);
    if (tokens.at(pos).type != TokenType::End) {
        throw std::runtime_error("Unexpected extra tokens at end.");
    }
    return result;
}
