import { render, screen } from "@testing-library/react";
import Button from "../../components/Button";

test("renders button with text", () => {
  render(<Button>Gönder</Button>);
  expect(screen.getByRole("button", { name: /Gönder/i })).toBeInTheDocument();
});