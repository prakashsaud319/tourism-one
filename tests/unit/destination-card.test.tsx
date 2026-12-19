import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DestinationCard } from "@/components/destinations/destination-card";
import { destinations } from "@/modules/destinations/data";

describe("DestinationCard", () => {
  it("shows the destination and its sample status", () => {
    render(<DestinationCard destination={destinations[0]} />);
    expect(screen.getByText("Khaptad National Park")).toBeInTheDocument();
    expect(screen.getByText(/SAMPLE data/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /view destination/i })).toHaveAttribute("href", "/destinations/khaptad-national-park");
  });
});
