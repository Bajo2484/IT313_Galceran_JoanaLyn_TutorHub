import {
  fireEvent,
  render,
} from "@testing-library/react-native";

import SessionsScreen from "../src/screens/SessionsScreen";
import type { TutoringSession } from "../src/types/tutoring";

const sampleSession: TutoringSession = {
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

const mockRefetch = jest.fn();
const mockRefetchBookings = jest.fn();
const mockRefetchFavorites = jest.fn();

const defaultQuery = {
  data: [sampleSession] as TutoringSession[],
  isLoading: false,
  isError: false,
  isRefetching: false,
  refetch: mockRefetch,
};

const mockUseSessions = jest.fn(() => defaultQuery);

const mockFilterState = {
  search: "",
  category: "All",
  setSearch: jest.fn(),
  setCategory: jest.fn(),
  clearFilters: jest.fn(),
};

jest.mock("@react-navigation/native", () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
  }),
}));

jest.mock("../src/context/AuthContext", () => ({
  useAuth: () => ({
    session: {
      user: {
        id: "test-user",
      },
    },
  }),
}));

jest.mock("../src/hooks/useSessions", () => ({
  useSessions: () => mockUseSessions(),
}));

jest.mock("../src/hooks/useMyBookings", () => ({
  useMyBookings: () => ({
    data: [],
    isLoading: false,
    isError: false,
    isRefetching: false,
    refetch: mockRefetchBookings,
  }),
}));

jest.mock("../src/hooks/useFavorites", () => ({
  useFavorites: () => ({
    data: [],
    isLoading: false,
    isError: false,
    isRefetching: false,
    refetch: mockRefetchFavorites,
  }),

  useToggleFavorite: () => ({
    mutate: jest.fn(),
    isPending: false,
    variables: undefined,
  }),
}));

jest.mock("../src/store/useFilterStore", () => ({
  categories: [
    "All",
    "Favorites",
    "Programming",
    "Math",
    "Science",
    "Languages",
    "Business",
  ],

  useFilterStore: (
    selector: (
      state: typeof mockFilterState
    ) => unknown
  ) => selector(mockFilterState),
}));

describe("SessionsScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockUseSessions.mockReturnValue(
      defaultQuery
    );
  });

  test("renders sessions successfully", async () => {
    const { getByText } = await render(
      <SessionsScreen />
    );

    expect(
      getByText("Data Structures")
    ).toBeTruthy();

    expect(
      getByText("1 session available")
    ).toBeTruthy();
  });

  test("shows a loading indicator while fetching sessions", async () => {
    mockUseSessions.mockReturnValue({
      ...defaultQuery,
      data: [],
      isLoading: true,
    });

    const { getByTestId, queryByText } =
      await render(<SessionsScreen />);

    expect(
      getByTestId("sessions-loading")
    ).toBeTruthy();

    expect(
      queryByText("Data Structures")
    ).toBeNull();
  });

  test("displays an error message when loading fails", async () => {
    mockUseSessions.mockReturnValue({
      ...defaultQuery,
      data: [],
      isError: true,
    });

    const { getByText } = await render(
      <SessionsScreen />
    );

    expect(
      getByText(
        "Failed to load your tutoring sessions."
      )
    ).toBeTruthy();

    expect(
      getByText("Try Again")
    ).toBeTruthy();
  });

  test("refetches data when Try Again is pressed", async () => {
    mockUseSessions.mockReturnValue({
      ...defaultQuery,
      data: [],
      isError: true,
    });

    const { getByText } = await render(
      <SessionsScreen />
    );

    await fireEvent.press(
      getByText("Try Again")
    );

    expect(mockRefetch).toHaveBeenCalledTimes(1);

    expect(
      mockRefetchBookings
    ).toHaveBeenCalledTimes(1);

    expect(
      mockRefetchFavorites
    ).toHaveBeenCalledTimes(1);
  });

  test("displays an empty message when no sessions exist", async () => {
    mockUseSessions.mockReturnValue({
      ...defaultQuery,
      data: [],
    });

    const { getByText } = await render(
      <SessionsScreen />
    );

    expect(
      getByText("No sessions match your search.")
    ).toBeTruthy();

    expect(
      getByText("0 sessions available")
    ).toBeTruthy();
  });
});