import styles from "./home.module.css";

const LINES = [
  { kind: "kw", text: "const" },
  { kind: "plain", text: " next = " },
  { kind: "fn", text: "makeCounter" },
  { kind: "plain", text: "();" },
];

// Static on purpose: it shows what a round looks like without loading PixiJS
// on the landing page.
export function TerminalDemo() {
  return (
    <div className={styles.terminal} aria-hidden="true">
      <div className={styles.terminalBar}>
        <span className={styles.terminalDots}>● ● ●</span>
        <span>dev@kamba: ~/ronda-3</span>
        <span className={styles.terminalTimer}>07 s</span>
      </div>
      <pre className={styles.terminalCode}>
        <code>
          <span className={styles.ln}>1</span>
          <span className={styles.kw}>function</span> <span className={styles.fn}>makeCounter</span>
          () {"{"}
          {"\n"}
          <span className={styles.ln}>2</span>
          {"  "}
          <span className={styles.kw}>let</span> n = <span className={styles.num}>2</span>;{"\n"}
          <span className={styles.ln}>3</span>
          {"  "}
          <span className={styles.kw}>return</span> () =&gt; ++n;{"\n"}
          <span className={styles.ln}>4</span>
          {"}"}
          {"\n"}
          <span className={styles.ln}>5</span>
          {LINES.map((part, i) => (
            <span key={i} className={styles[part.kind]}>
              {part.text}
            </span>
          ))}
          {"\n"}
          <span className={styles.ln}>6</span>
          <span className={styles.fn}>console</span>.<span className={styles.fn}>log</span>(
          <span className={styles.fn}>next</span>());
        </code>
      </pre>
      <div className={styles.terminalOptions}>
        <span>2</span>
        <span className={styles.picked}>3</span>
        <span>4</span>
        <span>undefined</span>
      </div>
      <p className={styles.terminalResult}>
        <span className={styles.str}>✓ certo</span> +842 pts · 2.º de 6 devs
      </p>
    </div>
  );
}
