import { writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));

function wrapMain(body) {
  return `#include <stdio.h>

int main(void) {
${body}
    return 0;
}
`;
}

const out = {};

for (let L = 1; L <= 10; L++) {
  out[L] = {
    lessons: [],
    quiz: [],
    assignments: [],
  };
}

/* --- Level 1 --- */
out[1].lessons = [
  { order: 1, title: "Why C and how a program is built", content: "C is small, fast, and close to the machine — ideal for OS, embedded, and understanding how programs run.\n\nA `.c` file is compiled and linked; `main` is the entry point; return 0 means success." },
  { order: 2, title: "Hello, stdout", content: "Use `printf` from `<stdio.h>` to print text. Specifiers: `%d` for int, `%c` for char. Statements end with `;`." },
  { order: 3, title: "Variables and int", content: "Declare variables before use: `int x = 3;`. Names should describe meaning (sum, count)." },
  { order: 4, title: "Reading with scanf", content: "Read an int: `scanf(\"%d\", &x);` — the `&` gives the address where scanf stores the value." },
  { order: 5, title: "Comments and style", content: "Use comments for *why* not *what*. Indent consistently." },
];
out[1].quiz = [
  { question: "Which header declares printf?", optionA: "<stdio.h>", optionB: "<stdlib.h>", optionC: "<string.h>", optionD: "<math.h>", correctAnswer: "A" },
  { question: "Correct scanf for one int into x?", optionA: "scanf(\"%d\", x);", optionB: "scanf(\"%d\", &x);", optionC: "scanf(\"%d\", *x);", optionD: "scanf(d, &x);", correctAnswer: "B" },
  { question: "Typical hosted C entry point?", optionA: "void start()", optionB: "int main(void)", optionC: "void main(void)", optionD: "_start()", correctAnswer: "B" },
  { question: "Print int n and newline?", optionA: "printf(\"%d\\n\", n);", optionB: "print(n);", optionC: "cout << n;", optionD: "putn(n);", correctAnswer: "A" },
  { question: "Valid C99 line comment?", optionA: "// comment", optionB: "# comment", optionC: "<!-- c -->", optionD: "'c'", correctAnswer: "A" },
];
out[1].assignments = [
  { sortOrder: 1, title: "Lab 1A — Arithmetic stdout", description: "Print exactly the digits of 50+70 (no extra text/spaces): 120", starterCode: wrapMain("    printf(\"%d\", 50+70);"), expectedOutput: "120" },
  { sortOrder: 2, title: "Lab 1B — Product from stdin", description: "Read two ints from stdin, print a*b then newline. Example stdin: 6 7 → stdout: 42 and newline.", starterCode: wrapMain("    int a, b;\n    scanf(\"%d %d\", &a, &b);\n    printf(\"%d\\n\", a * b);"), expectedOutput: "42" },
];

/* Level 2 */
out[2].lessons = [
  { order: 1, title: "Arithmetic operators", content: "`+ - * / %` on ints; `/` truncates toward zero; `%` is remainder." },
  { order: 2, title: "Precedence", content: "Parentheses clarify intent; avoid mixing int and float until needed." },
  { order: 3, title: "Compound assignment", content: "`+=` and friends update in place; know `++i` vs `i++` before using inside expressions." },
  { order: 4, title: "Relational && logical", content: "`== != < >` produce 0 or 1; combine with `&&` `||`; never confuse `=` with `==`." },
  { order: 5, title: "Casts", content: "Integer division vs floating division; explicit casts when you widen types." },
];
out[2].quiz = [
  { question: "17 % 5 equals?", optionA: "3", optionB: "2", optionC: "3.4", optionD: "0", correctAnswer: "B" },
  { question: "7 / 2 with int division?", optionA: "3", optionB: "3.5", optionC: "4", optionD: "-3", correctAnswer: "A" },
  { question: "x between 1 and 10 inclusive?", optionA: "1 <= x <= 10", optionB: "x >= 1 && x <= 10", optionC: "x > 1 || x < 10", optionD: "x in range", correctAnswer: "B" },
  { question: "Short-circuit: false && f()", optionA: "Always calls f()", optionB: "May skip f()", optionC: "Error", optionD: "Returns 1", correctAnswer: "B" },
  { question: "int x=2; x *= 3+1; x is", optionA: "7", optionB: "8", optionC: "9", optionD: "11", correctAnswer: "B" },
];
out[2].assignments = [
  { sortOrder: 1, title: "Lab 2A — Minutes to seconds", description: "Read m (minutes), print m*60 newline. stdin 5 → 300", starterCode: wrapMain("    int m;\n    scanf(\"%d\", &m);\n    printf(\"%d\\n\", m * 60);"), expectedOutput: "300" },
  { sortOrder: 2, title: "Lab 2B — Mean of three ints", description: "Read a b c, print (a+b+c)/3 (truncate). stdin 10 20 30 → 20", starterCode: wrapMain("    int a, b, c;\n    scanf(\"%d %d %d\", &a, &b, &c);\n    printf(\"%d\\n\", (a + b + c) / 3);"), expectedOutput: "20" },
];

/* 3 */
out[3].lessons = [
  { order: 1, title: "if / else", content: "Choose paths with if/else; use braces; 0 is false, non-zero is true." },
  { order: 2, title: "else if chains", content: "Order cases; first matching branch wins." },
  { order: 3, title: "switch", content: "Dispatch on int/char; use break unless fall-through is intentional." },
  { order: 4, title: "Ternary", content: "`a ? b : c` — use sparingly for readability." },
  { order: 5, title: "Logic bugs", content: "Off-by-one and `=` vs `==` are common; trace on paper." },
];
out[3].quiz = [
  { question: "if (0) x=1; else x=2; x is", optionA: "1", optionB: "2", optionC: "0", optionD: "UB", correctAnswer: "B" },
  { question: "Multi-line if bodies", optionA: "Always use { }", optionB: "Never", optionC: "Only else", optionD: "Indent only", correctAnswer: "A" },
  { question: "switch labels are", optionA: "Only float", optionB: "Integer-compatible", optionC: "Strings only", optionD: "Structs", correctAnswer: "B" },
  { question: "Missing break after case", optionA: "Compile error", optionB: "Often falls through", optionC: "Stops switch", optionD: "Jumps to main", correctAnswer: "B" },
  { question: "max = a>b ? a : b means", optionA: "if (a>b) max=a else max=b", optionB: "max=a+b", optionC: "min", optionD: "error", correctAnswer: "A" },
];
out[3].assignments = [
  { sortOrder: 1, title: "Lab 3A — Sign label", description: "Read n; use stdin 7. Print POS if n>0, NEG if n<0, ZERO if 0, each as word then newline.", starterCode: wrapMain("    int n;\n    scanf(\"%d\", &n);\n    if (n > 0) printf(\"POS\\n\");\n    else if (n < 0) printf(\"NEG\\n\");\n    else printf(\"ZERO\\n\");"), expectedOutput: "POS" },
  { sortOrder: 2, title: "Lab 3B — Max of two", description: "Read a b; print larger (either if equal). stdin 3 9 → 9", starterCode: wrapMain("    int a, b;\n    scanf(\"%d %d\", &a, &b);\n    printf(\"%d\\n\", a > b ? a : b);"), expectedOutput: "9" },
];

/* 4 */
out[4].lessons = [
  { order: 1, title: "for loops", content: "`for (init; cond; step)` — common idiom `for (i=0;i<n;i++)`." },
  { order: 2, title: "while / do-while", content: "Test at top vs bottom; choose what reads best." },
  { order: 3, title: "break / continue", content: "Control inner loop; avoid spaghetti." },
  { order: 4, title: "Nested loops", content: "Inner completes per outer iteration; mind complexity." },
  { order: 5, title: "Loop invariants (intro)", content: "State what stays true each iteration when reasoning." },
];
out[4].quiz = [
  { question: "for(i=0;i<5;i++) runs how many times?", optionA: "4", optionB: "5", optionC: "6", optionD: "0", correctAnswer: "B" },
  { question: "while(0) runs", optionA: "forever", optionB: "never", optionC: "once", optionD: "twice", correctAnswer: "B" },
  { question: "continue skips", optionA: "condition forever", optionB: "rest of body, next iter", optionC: "program", optionD: "compile", correctAnswer: "B" },
  { question: "do-while ensures", optionA: "0 runs", optionB: "body at least once", optionC: "infinite", optionD: "parallel", correctAnswer: "B" },
  { question: "doubling n in O(n²) nested loops ~", optionA: "same time", optionB: "4x time", optionC: "2x", optionD: "half", correctAnswer: "B" },
];
out[4].assignments = [
  { sortOrder: 1, title: "Lab 4A — Sum 1..n", description: "Read n>=1, print sum 1+...+n. stdin 5 → 15", starterCode: wrapMain("    int n, i, s = 0;\n    scanf(\"%d\", &n);\n    for (i = 1; i <= n; i++) s += i;\n    printf(\"%d\\n\", s);"), expectedOutput: "15" },
  { sortOrder: 2, title: "Lab 4B — Factorial", description: "Read n (0..12), print n!. stdin 4 → 24 ; 0 → 1", starterCode: wrapMain("    int n, i, f = 1;\n    scanf(\"%d\", &n);\n    for (i = 2; i <= n; i++) f *= i;\n    printf(\"%d\\n\", f);"), expectedOutput: "24" },
];

/* 5 */
out[5].lessons = [
  { order: 1, title: "1D arrays", content: "`int a[10]`; indices 0..n-1; no out-of-bounds access." },
  { order: 2, title: "Init arrays", content: "`int a[] = {1,2,3};` — auto size from initializer." },
  { order: 3, title: "Passing arrays", content: "Pass pointer + length; document read-only with const." },
  { order: 4, title: "Min/max scan", content: "O(n) single pass over elements." },
  { order: 5, title: "Buffers", content: "Know capacity vs used length for I/O and embedded." },
];
out[5].quiz = [
  { question: "Valid index for int a[5]", optionA: "5", optionB: "4", optionC: "-1", optionD: "10", correctAnswer: "B" },
  { question: "Reading past array end is", optionA: "UB", optionB: "0", optionC: "safe", optionD: "checked", correctAnswer: "A" },
  { question: "Typical sizeof(a) in declaring scope int a[10]?", optionA: "10", optionB: "10*sizeof(int)", optionC: "ptr size", optionD: "1", correctAnswer: "B" },
  { question: "Finding max needs", optionA: "O(n)", optionB: "O(1) always", optionC: "sort first always", optionD: "O(n²) min", correctAnswer: "A" },
  { question: "int b[3]={1}; other elements often", optionAUB: "?", optionA: "garbage if auto", optionB: "always 1", optionC: "compile err", optionD: "NaN", correctAnswer: "A" },
];
// fix typo optionAUB
out[5].quiz[4] = { question: "int b[3]={1}; b[1],b[2] auto storage", optionA: "often garbage until set", optionB: "always 1", optionC: "error", optionD: "float", correctAnswer: "A" };

out[5].assignments = [
  { sortOrder: 1, title: "Lab 5A — Array sum", description: "Line1: n. Line2: n ints. Print sum. stdin 3 / 2 5 1 → 8", starterCode: wrapMain("    int n, i, x, s = 0;\n    scanf(\"%d\", &n);\n    for (i = 0; i < n; i++) { scanf(\"%d\", &x); s += x; }\n    printf(\"%d\\n\", s);"), expectedOutput: "8" },
  { sortOrder: 2, title: "Lab 5B — Count evens", description: "n then n ints; print count of even. stdin 4 / 1 2 3 4 → 2", starterCode: wrapMain("    int n, i, x, c = 0;\n    scanf(\"%d\", &n);\n    for (i = 0; i < n; i++) {\n      scanf(\"%d\", &x);\n      if (x % 2 == 0) c++;\n    }\n    printf(\"%d\\n\", c);"), expectedOutput: "2" },
];

/* 6 pointers */
out[6].lessons = [
  { order: 1, title: "Addresses and *", content: "&x gives address; *p dereferences." },
  { order: 2, title: "Pointers and arrays", content: "a[i] is *(a+i); pointer arithmetic scales by element size." },
  { order: 3, title: "Output parameters", content: "Write through int *out." },
  { order: 4, title: "Pitfalls", content: "NULL deref and stale pointers are UB." },
  { order: 5, title: "volatile intro", content: "Hardware may change values — embedded track expands this." },
];
out[6].quiz = [
  { question: "&x for int x has type", optionA: "int", optionB: "int*", optionC: "void", optionD: "char*", correctAnswer: "B" },
  { question: "*p with int a=3; p=&a", optionA: "3", optionB: "addr", optionC: "sizeof", optionD: "err", correctAnswer: "A" },
  { question: "p+1 on int* advances", optionA: "1 byte", optionB: "sizeof(int) bytes", optionC: "2 bits", optionD: "UB always", correctAnswer: "B" },
  { question: "Dereferencing NULL is", optionA: "UB", optionB: "0", optionC: "safe", optionD: "optional", correctAnswer: "A" },
  { question: "volatile hints", optionA: "faster", optionB: "value may change outside flow", optionC: "const", optionD: "inline", correctAnswer: "B" },
];
out[6].assignments = [
  { sortOrder: 1, title: "Lab 6A — Swap", description: "Implement swap; stdin 3 9 → 9 3", starterCode: `#include <stdio.h>
void swap(int *x, int *y) {
    int t = *x;
    *x = *y;
    *y = t;
}
int main(void) {
    int a, b;
    scanf("%d %d", &a, &b);
    swap(&a, &b);
    printf("%d %d\\n", a, b);
    return 0;
}
`, expectedOutput: "9 3" },
  { sortOrder: 2, title: "Lab 6B — Pointer sum", description: "Sum int a[5]={1,2,3,4,5} using p++", starterCode: `#include <stdio.h>
int main(void) {
    int a[5] = {1,2,3,4,5};
    int *p = a;
    int s = 0;
    while (p < a + 5) { s += *p; p++; }
    printf("%d\\n", s);
    return 0;
}
`, expectedOutput: "15" },
];

/* 7 functions */
out[7].lessons = [
  { order: 1, title: "Prototypes", content: "Declare before call; share via headers." },
  { order: 2, title: "Stack frames", content: "Locals live on stack; recursion costs depth." },
  { order: 3, title: "static file scope", content: "static at file scope limits symbol visibility." },
  { order: 4, title: "inline (C99)", content: "static inline for tiny helpers." },
  { order: 5, title: "Modularity", content: "Split .c/.h; one responsibility per module." },
];
out[7].quiz = [
  { question: "Prototype purpose", optionA: "declare signature", optionB: "allocate heap", optionC: "link only", optionD: "macro", correctAnswer: "A" },
  { question: "Recursion needs", optionA: "base case", optionB: "no base", optionC: "volatile", optionD: "malloc", correctAnswer: "A" },
  { question: "static function file scope", optionA: "extern always", optionB: "internal linkage", optionC: "weak", optionD: "inline only", correctAnswer: "B" },
  { question: "Stack overflow", optionA: "too much malloc", optionB: "deep recursion/locals", optionC: "printf", optionD: "return", correctAnswer: "B" },
  { question: "Header guards prevent", optionA: "double include", optionB: "malloc", optionC: "floats", optionD: "main", correctAnswer: "A" },
];
out[7].assignments = [
  { sortOrder: 1, title: "Lab 7A — iabs", description: "int iabs(int x) absolute value; stdin -8 → 8", starterCode: `#include <stdio.h>
int iabs(int x) { return x < 0 ? -x : x; }
int main(void) {
    int n;
    scanf("%d", &n);
    printf("%d\\n", iabs(n));
    return 0;
}
`, expectedOutput: "8" },
  { sortOrder: 2, title: "Lab 7B — ipow", description: "b^e for e>=0 loop; stdin 2 5 → 32", starterCode: `#include <stdio.h>
int ipow(int b, int e) {
    int r = 1, i;
    for (i = 0; i < e; i++) r *= b;
    return r;
}
int main(void) {
    int b, e;
    scanf("%d %d", &b, &e);
    printf("%d\\n", ipow(b, e));
    return 0;
}
`, expectedOutput: "32" },
];

/* 8 strings */
out[8].lessons = [
  { order: 1, title: "C strings", content: "char array ending with '\\0'; string.h helpers." },
  { order: 2, title: "Bounded copy", content: "Avoid unbounded strcpy on user data." },
  { order: 3, title: "Manual length", content: "Count until NUL." },
  { order: 4, title: "strcmp", content: "Returns <0, 0, >0." },
  { order: 5, title: "Literals", content: "char *s = \"hi\" may be read-only; use char buf[] to mutate." },
];
out[8].quiz = [
  { question: "strlen excludes", optionA: "\\0", optionB: "spaces", optionC: "first char", optionD: "digits", correctAnswer: "A" },
  { question: "strcmp(\"ab\",\"ac\") typically", optionA: "0", optionB: "negative", optionC: "positive", optionD: "NaN", correctAnswer: "B" },
  { question: "Buffer overflow often from", optionA: "unchecked copy to char[]", optionB: "%d", optionC: "return 0", optionD: "const", correctAnswer: "A" },
  { question: "char s[] = \"x\" size", optionA: "1", optionB: "2", optionC: "0", optionD: "ptr", correctAnswer: "B" },
  { question: "NTBS required for", optionA: "most string.h funcs", optionB: "bitwise only", optionC: "volatile", optionD: "malloc", correctAnswer: "A" },
];
out[8].assignments = [
  { sortOrder: 1, title: "Lab 8A — Manual strlen", description: "Read word (no spaces) max 63 chars; print length without strlen. stdin embed → 5", starterCode: wrapMain("    char buf[64];\n    int i = 0;\n    scanf(\"%63s\", buf);\n    while (buf[i] != '\\0') i++;\n    printf(\"%d\\n\", i);"), expectedOutput: "5" },
  { sortOrder: 2, title: "Lab 8B — Uppercase first", description: "Read word; print 1 if first char A-Z else 0. stdin Arm → 1", starterCode: wrapMain("    char buf[64];\n    scanf(\"%63s\", buf);\n    if (buf[0] >= 'A' && buf[0] <= 'Z') printf(\"1\\n\");\n    else printf(\"0\\n\");"), expectedOutput: "1" },
];

/* 9 structs */
out[9].lessons = [
  { order: 1, title: "struct", content: "Group related fields; . and -> access." },
  { order: 2, title: "typedef", content: "Cleaner type names." },
  { order: 3, title: "Padding", content: "Alignment affects sizeof." },
  { order: 4, title: "Arrays of struct", content: "Tables of records." },
  { order: 5, title: "API shape", content: "Pass large structs by pointer." },
];
out[9].quiz = [
  { question: "p->x means", optionA: "(*p).x", optionB: "p.x", optionC: "&p", optionD: "volatile", correctAnswer: "A" },
  { question: "struct size may include", optionA: "padding", optionB: "only data you typed", optionC: "never extra", optionD: "float only", correctAnswer: "A" },
  { question: "typedef is", optionA: "alias", optionB: "new runtime type", optionC: "macro", optionD: "thread", correctAnswer: "A" },
  { question: "earlier Time compare", optionA: "compare h then m", optionB: "ignore m", optionC: "use float only", optionD: "malloc", correctAnswer: "A" },
  { question: "Large struct return", optionA: "often by ptr/out-param", optionB: "always by value blindly", optionC: "never pass", optionD: "Java", correctAnswer: "A" },
];
out[9].assignments = [
  { sortOrder: 1, title: "Lab 9A — Rect area", description: "typedef struct {int w,h;} Rect; stdin 6 7 → 42", starterCode: `#include <stdio.h>
typedef struct { int w, h; } Rect;
int main(void) {
    Rect r;
    scanf("%d %d", &r.w, &r.h);
    printf("%d\\n", r.w * r.h);
    return 0;
}
`, expectedOutput: "42" },
  { sortOrder: 2, title: "Lab 9B — earlier time", description: "stdin t1.h t1.m t2.h t2.m — print 1 if t1 earlier than t2 else 0. 10 30 vs 9 45 → 0", starterCode: `#include <stdio.h>
typedef struct { int h, m; } Time;
int earlier(Time a, Time b) {
    if (a.h < b.h) return 1;
    if (a.h > b.h) return 0;
    return a.m < b.m;
}
int main(void) {
    Time t1, t2;
    scanf("%d %d %d %d", &t1.h, &t1.m, &t2.h, &t2.m);
    printf("%d\\n", earlier(t1, t2));
    return 0;
}
`, expectedOutput: "0" },
];

/* 10 malloc */
out[10].lessons = [
  { order: 1, title: "malloc/free", content: "Heap blocks; check NULL; balance frees." },
  { order: 2, title: "calloc", content: "Zeroed array allocation." },
  { order: 3, title: "realloc", content: "May move pointer." },
  { order: 4, title: "Ownership", content: "Document who frees." },
  { order: 5, title: "When skip heap", content: "ISRs/tiny MCUs often static pools." },
];
out[10].quiz = [
  { question: "malloc failure", optionA: "NULL", optionB: "0 ptr usable", optionC: "throws", optionD: "rand", correctAnswer: "A" },
  { question: "free(NULL)", optionA: "UB", optionB: "no-op", optionC: "crash", optionD: "leak", correctAnswer: "B" },
  { question: "realloc may", optionA: "move block", optionB: "never move", optionC: "stack only", optionD: "ROM", correctAnswer: "A" },
  { question: "use-after-free", optionA: "UB", optionB: "0", optionC: "safe", optionD: "OK small", correctAnswer: "A" },
  { question: "calloc zeros", optionA: "bytes", optionB: "never", optionC: "volatile", optionD: "linker", correctAnswer: "A" },
];
out[10].assignments = [
  { sortOrder: 1, title: "Lab 10A — malloc sum 1..n", description: "Read n 1..100, malloc n ints, fill 1..n, print sum, free. stdin 4 → 10", starterCode: `#include <stdio.h>
#include <stdlib.h>
int main(void) {
    int n, i, *a, s = 0;
    scanf("%d", &n);
    a = malloc(sizeof(int) * (size_t)n);
    for (i = 0; i < n; i++) a[i] = i + 1;
    for (i = 0; i < n; i++) s += a[i];
    printf("%d\\n", s);
    free(a);
    return 0;
}
`, expectedOutput: "10" },
  { sortOrder: 2, title: "Lab 10B — strdup clone", description: "Read word max 31 chars; malloc(strlen+1), strcpy, print, free. stdin abc → abc", starterCode: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
int main(void) {
    char buf[32];
    char *c;
    scanf("%31s", buf);
    c = malloc(strlen(buf) + 1);
    strcpy(c, buf);
    printf("%s\\n", c);
    free(c);
    return 0;
}
`, expectedOutput: "abc" },
];

const dest = join(__dirname, "..", "prisma", "data", "c-curriculum.json");
writeFileSync(dest, JSON.stringify(out, null, 0), "utf8");
console.log("wrote", dest);
