---
title: Final: Space Quiz
kind: mastery
xp: 40
gems: 10
---
=== theory
Blast off with a little quiz app! 🚀 It has two "screens" (the questions and the result), answer buttons, feedback, a score and a restart button. The questions are ready in the `questions` array: each has the `question` text, three `options` and the index of the correct `answer`. Think about which state you need: the current question index, the score, the picked answer and whether the quiz is finished.
=== task
Build the quiz in `App`.

**Question screen**
- A `Text` with `testID="progress"` showing `Question 1 of 3` (then `2 of 3`, `3 of 3`).
- A `Text` with `testID="question"` showing the current question.
- One `Pressable` per option, each with `testID="option"`, showing the option text. Pressing an option records the answer: if it's the correct index, add 1 to the score. After an answer is picked, further option presses do nothing.
- After an answer is picked, show a `Text` with `testID="feedback"`: `Correct!` or `Not quite!`, and a `Pressable` with `testID="next"` and the text `Next`. Neither is shown before answering.
- `Next` moves to the next question (no answer picked yet). After the last question it shows the result screen.

**Result screen** (shown instead of the question screen)
- A `Text` with `testID="result"` showing `You scored ` + score + ` of 3` (e.g. `You scored 2 of 3`).
- A `Pressable` with `testID="restart"` and the text `Play again` that resets everything back to question 1 with a score of 0.
=== hint
Keep `index`, `score`, `picked` (`null` until an answer is chosen) and `finished` in state. In `next()`: if `index + 1 < questions.length`, go to the next index; otherwise set `finished` to `true`.
=== starter
import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

const questions = [
  { question: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter"], answer: 1 },
  { question: "What is the closest star to Earth?", options: ["The Sun", "Sirius", "Polaris"], answer: 0 },
  { question: "How many moons does Earth have?", options: ["Two", "None", "One"], answer: 2 },
];

export default function App() {
  // Build the quiz here

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🚀 Space Quiz</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 12 },
  title: { fontSize: 26, fontWeight: "700" },
});
=== solution
import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

const questions = [
  { question: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter"], answer: 1 },
  { question: "What is the closest star to Earth?", options: ["The Sun", "Sirius", "Polaris"], answer: 0 },
  { question: "How many moons does Earth have?", options: ["Two", "None", "One"], answer: 2 },
];

export default function App() {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState(null);
  const [finished, setFinished] = useState(false);

  const current = questions[index];

  function choose(optionIndex) {
    if (picked !== null) return;
    setPicked(optionIndex);
    if (optionIndex === current.answer) {
      setScore(score + 1);
    }
  }

  function next() {
    setPicked(null);
    if (index + 1 < questions.length) {
      setIndex(index + 1);
    } else {
      setFinished(true);
    }
  }

  function restart() {
    setIndex(0);
    setScore(0);
    setPicked(null);
    setFinished(false);
  }

  if (finished) {
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>🏁 Mission complete</Text>
        <Text testID="result" style={styles.result}>You scored {score} of {questions.length}</Text>
        <Pressable testID="restart" style={styles.button} onPress={restart}>
          <Text style={styles.buttonText}>Play again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🚀 Space Quiz</Text>
      <Text testID="progress" style={styles.progress}>Question {index + 1} of {questions.length}</Text>
      <Text testID="question" style={styles.question}>{current.question}</Text>
      {current.options.map((option, i) => (
        <Pressable
          key={option}
          testID="option"
          style={[
            styles.option,
            picked !== null && i === current.answer && styles.correct,
            picked === i && i !== current.answer && styles.wrong,
          ]}
          onPress={() => choose(i)}
        >
          <Text>{option}</Text>
        </Pressable>
      ))}
      {picked !== null && (
        <>
          <Text testID="feedback" style={styles.feedback}>
            {picked === current.answer ? "Correct!" : "Not quite!"}
          </Text>
          <Pressable testID="next" style={styles.button} onPress={next}>
            <Text style={styles.buttonText}>Next</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 12 },
  title: { fontSize: 26, fontWeight: "700" },
  progress: { color: "#6b7280" },
  question: { fontSize: 20, fontWeight: "600" },
  option: { padding: 14, borderRadius: 10, borderWidth: 1, borderColor: "#c7d2fe" },
  correct: { backgroundColor: "#dcfce7", borderColor: "#16a34a" },
  wrong: { backgroundColor: "#fee2e2", borderColor: "#dc2626" },
  feedback: { fontSize: 18, fontWeight: "700" },
  result: { fontSize: 22 },
  button: { backgroundColor: "#4338ca", padding: 12, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "700" },
});
=== tests
expr | Starts on question 1 with three options and no Next | text(tid("progress")) === "Question 1 of 3" && text(tid("question")) === "Which planet is known as the Red Planet?" && $$(tid("option")).length === 3 && $(tid("next")) === null && $(tid("feedback")) === null
expr | Right and wrong answers get feedback | (await press($$(tid("option"))[1]), text(tid("feedback")) === "Correct!") && (await press(tid("next")), await press($$(tid("option"))[2]), text(tid("feedback")) === "Not quite!")
expr | Next moves to question 2 | (await press($$(tid("option"))[0]), await press(tid("next")), text(tid("progress")) === "Question 2 of 3" && text(tid("question")) === "What is the closest star to Earth?" && $(tid("next")) === null)
expr | A perfect run scores 3 of 3, and extra presses don't count | (await press($$(tid("option"))[1]), await press($$(tid("option"))[1]), await press(tid("next")), await press($$(tid("option"))[0]), await press(tid("next")), await press($$(tid("option"))[2]), await press(tid("next")), text(tid("result")) === "You scored 3 of 3" && $(tid("question")) === null)
expr | Changing your answer is not allowed and Play again restarts | (await press($$(tid("option"))[0]), await press($$(tid("option"))[1]), await press(tid("next")), await press($$(tid("option"))[0]), await press(tid("next")), await press($$(tid("option"))[0]), await press(tid("next")), text(tid("result")) === "You scored 1 of 3") && (await press(tid("restart")), text(tid("progress")) === "Question 1 of 3" && $(tid("result")) === null)
