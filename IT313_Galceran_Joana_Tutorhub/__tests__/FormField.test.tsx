import { fireEvent, render } from "@testing-library/react-native";

import FormField from "../src/components/FormField";

describe("FormField", () => {
  test("renders the field label and placeholder", async () => {
    const { getByText, getByPlaceholderText } =
      await render(
        <FormField
          label="Student ID"
          placeholder="Enter your student ID"
          value=""
          onChangeText={jest.fn()}
        />
      );

    expect(
      getByText("Student ID")
    ).toBeTruthy();

    expect(
      getByPlaceholderText("Enter your student ID")
    ).toBeTruthy();
  });

  test("displays the validation error message", async () => {
    const { getByText } = await render(
      <FormField
        label="Student ID"
        value="12345"
        onChangeText={jest.fn()}
        error="Student ID must contain exactly 10 digits."
      />
    );

    expect(
      getByText(
        "Student ID must contain exactly 10 digits."
      )
    ).toBeTruthy();
  });

  test("does not display an error when none is provided", async () => {
    const { queryByText } = await render(
      <FormField
        label="Student ID"
        value="2024300001"
        onChangeText={jest.fn()}
      />
    );

    expect(
      queryByText(
        "Student ID must contain exactly 10 digits."
      )
    ).toBeNull();
  });

  test("calls onChangeText when the user enters text", async () => {
    const onChangeText = jest.fn();

    const { getByPlaceholderText } = await render(
      <FormField
        label="Topic"
        placeholder="Enter your topic"
        value=""
        onChangeText={onChangeText}
      />
    );

    await fireEvent.changeText(
      getByPlaceholderText("Enter your topic"),
      "Data Structures"
    );

    expect(onChangeText).toHaveBeenCalledWith(
      "Data Structures"
    );
  });

  test("supports a numeric keyboard", async () => {
    const { getByLabelText } = await render(
      <FormField
        label="Student ID"
        keyboardType="number-pad"
        maxLength={10}
        value=""
        onChangeText={jest.fn()}
      />
    );

    const input = getByLabelText("Student ID");

    expect(input.props.keyboardType).toBe(
      "number-pad"
    );

    expect(input.props.maxLength).toBe(10);
  });
});