from __future__ import annotations

import unittest

from eac_wiki.metascript import evaluate_expression, resolve_template


class TemplateTests(unittest.TestCase):
    def test_a_parameter_block_keeps_its_content_only_when_its_condition_matches(self) -> None:
        template = "[[A] kept_a = yes ][[!A] fallback = yes ]tail"

        self.assertEqual(resolve_template(template), " fallback = yes tail")
        self.assertEqual(resolve_template(template, {"A": "value"}), " kept_a = yes tail")

    def test_a_parameter_default_applies_only_when_the_call_has_no_value(self) -> None:
        template = "amount = $AMOUNT|7$ name = $NAME$"

        self.assertEqual(resolve_template(template), "amount = 7 name = $NAME$")
        self.assertEqual(resolve_template(template, {"AMOUNT": "3", "NAME": "x"}),
                         "amount = 3 name = x")


class MathTests(unittest.TestCase):
    def test_inline_math_uses_operator_precedence_absolute_value_and_scripted_variables(self) -> None:
        expression = "@\\[ | 2 * ( 1 - base / reward ) | + 10 % 3 ]"

        self.assertEqual(evaluate_expression(expression, {"base": "100", "reward": "5"}.get), 39.0)

    def test_inline_math_modulo_keeps_the_dividend_sign(self) -> None:
        self.assertEqual(evaluate_expression("@[ -7 % 4 ]", lambda name: None), -3.0)

    def test_inline_math_returns_none_when_a_variable_or_operand_is_unknown(self) -> None:
        self.assertIsNone(evaluate_expression("@[ missing + 1 ]", lambda name: None))
        self.assertIsNone(evaluate_expression("@[ 1 / 0 ]", lambda name: None))


if __name__ == "__main__":
    unittest.main()
