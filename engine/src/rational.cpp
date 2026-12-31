#include "rational.h"

#include <numeric>
#include <stdexcept>

Rational::Rational(std::int64_t numerator, std::int64_t denominator)
    : num(numerator), den(denominator) {
    if (den == 0) throw std::runtime_error("Division by zero error.");
    if (den == 1) return;

    if (den < 0) {
        den = -den;
        num = -num;
    }
    const auto divisor = std::gcd(num, den);
    den /= divisor;
    num /= divisor;
}

std::string Rational::toString() const {
    if (den == 1) return std::to_string(num);
    return std::to_string(num) + "/" + std::to_string(den);
}

Rational operator+(const Rational& a, const Rational& b) {
    return {a.num * b.den + b.num * a.den, a.den * b.den};
}

Rational operator-(const Rational& a, const Rational& b) {
    return {a.num * b.den - b.num * a.den, a.den * b.den};
}

Rational operator*(const Rational& a, const Rational& b) {
    return {a.num * b.num, a.den * b.den};
}

Rational operator/(const Rational& a, const Rational& b) {
    return {a.num * b.den, a.den * b.num};
}
