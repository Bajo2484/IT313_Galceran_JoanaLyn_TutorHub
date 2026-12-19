import { fireEvent, render } from "@testing-library/react-native";

import SessionCard from "../src/components/SessionCard";
import type { TutoringSession } from "../src/types/tutoring";

const session: TutoringSession = {
  id: 1,
  subject: "Data Structures",
  category: "Programming",
  description: "Linked lists, stacks, and queues.",
  tutor: "Ana Cruz, BSIT 4",
  day: "Mon",
  start_time: "15:00",
  end_time: "16:30",
  room: "ICT Building, Lab 2",
  lat: 8.4542,
  lng: 124.6319,
  seats: 5,
  color: "#2563EB",
};

describe("SessionCard", () => {
  test("renders the session subject and description", async () => {
    const { getByText } = await render(
      <SessionCard
        session={session}
        onPress={jest.fn()}
      />
    );

    expect(
      getByText("Data Structures")
    ).toBeTruthy();

    expect(
      getByText("Linked lists, stacks, and queues.")
    ).toBeTruthy();
  });

  test("displays the Booked badge", async () => {
    const { getByText } = await render(
      <SessionCard
        session={session}
        booked={true}
        onPress={jest.fn()}
      />
    );

    expect(getByText("Booked")).toBeTruthy();
  });

  test("displays the Conflict badge", async () => {
    const { getByText } = await render(
      <SessionCard
        session={session}
        conflict={true}
        onPress={jest.fn()}
      />
    );

    expect(getByText("Conflict")).toBeTruthy();
  });

  test("calls onPress when the session card is pressed", async () => {
    const onPress = jest.fn();

    const { getByText } = await render(
      <SessionCard
        session={session}
        onPress={onPress}
      />
    );

    await fireEvent.press(
      getByText("Data Structures")
    );

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test("calls onToggleFavorite when the favorite button is pressed", async () => {
    const onToggleFavorite = jest.fn();

    const { getByLabelText } = await render(
      <SessionCard
        session={session}
        onPress={jest.fn()}
        favorite={false}
        onToggleFavorite={onToggleFavorite}
      />
    );

    await fireEvent.press(
      getByLabelText("Add to favorites")
    );

    expect(onToggleFavorite).toHaveBeenCalledTimes(1);
  });

  test("hides status badges when they are not applicable", async () => {
    const { queryByText } = await render(
      <SessionCard
        session={session}
        booked={false}
        conflict={false}
        onPress={jest.fn()}
      />
    );

    expect(queryByText("Booked")).toBeNull();
    expect(queryByText("Conflict")).toBeNull();
  });
});