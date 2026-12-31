#pragma once

#include <cstdint>
#include <string>

// Store every result in lowest terms with a positive denominator.
class Rational {
public:
    Rational(std::int64_t numerator, std::int64_t denominator);
    std::string toString() const;
    Rational factorial() const;
    Rational absolute() const;

    friend Rational operator+(const Rational& a, const Rational& b);
    friend Rational operator-(const Rational& a, const Rational& b);
    friend Rational operator*(const Rational& a, const Rational& b);
    friend Rational operator/(const Rational& a, const Rational& b);
    friend Rational operator%(const Rational& a, const Rational& b);

private:
    std::int64_t num;
    std::int64_t den;
};
