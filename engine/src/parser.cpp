#include "parser.h"

#include <stdexcept>

int Rules::power(const Token& token) const {
    // A color tier always outranks every operator in the tier below.
    int tier = 0;
    if (token.color) {
        const auto index = colors.find(token.color);
        if (index == colors.npos) throw std::runtime_error("Unknown color.");
        tier = static_cast<int>(colors.size() - index);
    }
    auto index = order.find(token.op);
    if (index == order.npos) throw std::runtime_error("Missing operator precedence.");
    while (index >= 2 && order[index - 1] == '=') index -= 2;
    return tier * static_cast<int>(order.size()) + static_cast<int>(order.size() - index);
}

Rational Parser::apply(char op, const Rational& lhs, const Rational& rhs) const {
    switch (op) {
        case '+': return lhs + rhs;
        case '-': return lhs - rhs;
        case '*': return lhs * rhs;
        case '/': return lhs / rhs;
        case '%': return lhs % rhs;
        case '&':
        case '@': {
            const auto formula = op == '&' ? rules.ampersand : rules.diamond;
            if (formula.empty()) throw std::runtime_error("Undefined operator.");
            // Definitions use ordinary precedence, independent of the board.
            const auto body = tokenize(formula);
            const Rules standard{"*=/=%+=-", {}, {}, {}};
            return Parser(body, standard, &lhs, &rhs).parseExpression();
        }
        default: throw std::runtime_error("Unknown operator.");
    }
}

Rational Parser::parsePrefix() {
    const auto& token = tokens.at(pos++);
    if (token.type == TokenType::Number) return {token.number, 1};
    if (token.type == TokenType::Variable && a && b) return token.op == 'a' ? *a : *b;
    if (token.type == TokenType::Prefix) {
        const auto value = parsePrefix();
        return token.op == '~' ? Rational(0, 1) - value : value.absolute();
    }
    if (token.type == TokenType::LParen) {
        const auto inside = parseExpr(0);
        if (tokens.at(pos++).type != TokenType::RParen) throw std::runtime_error("Missing ')'.");
        return inside;
    }
    throw std::runtime_error("Expected an operand.");
}

Rational Parser::parseExpr(int minBindingPower) {
    auto lhs = parsePrefix();
    while (tokens.at(pos).type == TokenType::Factorial) {
        lhs = lhs.factorial();
        ++pos;
    }
    while (tokens.at(pos).type == TokenType::Operator) {
        const auto& token = tokens[pos];
        const int power = rules.power(token);
        if (power < minBindingPower) break;
        ++pos;
        const auto rhs = parseExpr(power + (rules.right ? 0 : 1));
        lhs = apply(token.op, lhs, rhs);
    }
    return lhs;
}

Rational Parser::parseExpression() {
    const auto result = parseExpr(0);
    if (tokens.at(pos).type != TokenType::End) throw std::runtime_error("Unexpected extra tokens.");
    return result;
}
