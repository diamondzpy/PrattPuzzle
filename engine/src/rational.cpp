#include "rational.h"

#include <limits>
#include <numeric>
#include <stdexcept>

namespace {
using Int = std::int64_t;

Int product(Int a, Int b) {
    Int result;
    if (__builtin_mul_overflow(a, b, &result)) throw std::overflow_error("Product out of range.");
    return result;
}
} // namespace

Rational::Rational(Int numerator, Int denominator) : num(numerator), den(denominator) {
    if (den == 0) throw std::domain_error("Division by zero.");
    // Normalization and gcd both need representable absolute values.
    if (num == std::numeric_limits<Int>::min() || den == std::numeric_limits<Int>::min()) {
        throw std::overflow_error("Fraction out of range.");
    }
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
    Int sum;
    if (__builtin_add_overflow(product(a.num, b.den), product(b.num, a.den), &sum)) {
        throw std::overflow_error("Sum out of range.");
    }
    return {sum, product(a.den, b.den)};
}

Rational operator-(const Rational& a, const Rational& b) {
    return a + Rational(-b.num, b.den);
}

Rational operator*(const Rational& a, const Rational& b) {
    return {product(a.num, b.num), product(a.den, b.den)};
}

Rational operator/(const Rational& a, const Rational& b) {
    return {product(a.num, b.den), product(a.den, b.num)};
}

Rational operator%(const Rational& a, const Rational& b) {
    if (a.den != 1 || b.den != 1 || b.num == 0) {
        throw std::domain_error("Modulus needs integers and a nonzero divisor.");
    }
    const Int modulus = b.absolute().num;
    const Int remainder = a.num % modulus;
    return {remainder < 0 ? remainder + modulus : remainder, 1};
}

Rational Rational::absolute() const {
    return {num < 0 ? -num : num, den};
}

Rational Rational::factorial() const {
    if (den != 1 || num < 0 || num > 20) throw std::domain_error("Invalid factorial.");
    Int result = 1;
    for (Int i = 2; i <= num; ++i) result *= i;
    return {result, 1};
}
