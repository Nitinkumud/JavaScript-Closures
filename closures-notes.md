# JavaScript Closures — Presenter Notes

---

## 1. What is a Closure?

A **closure** is the combination of a function bundled together with references to its surrounding **lexical environment** (scope).

> In simple terms: A closure gives you access to an outer function's scope from an inner function, **even after the outer function has finished executing**.

**MDN Definition:**
> "A closure is the combination of a function and the lexical environment within which that function was declared."

---

## 2. How JavaScript Scope Works (Foundation)

- JavaScript uses **lexical scoping** — the scope of a variable is determined by where it is written in the source code.
- Every function creates its own scope.
- Inner functions have access to variables of outer functions.

```
Global Scope
  └── outer() scope  → var x = 10
        └── inner() scope  → can access x
```

---

## 3. How Closures Are Formed

1. A function is defined **inside** another function.
2. The inner function **references** a variable from the outer function.
3. The inner function is **returned** or passed out.
4. Even after the outer function returns, the inner function **remembers** the outer scope.

```js
function outer() {
  let count = 0;           // outer variable
  return function inner() {
    count++;               // inner accesses outer variable
    console.log(count);
  };
}

const counter = outer();   // outer() has finished
counter(); // 1            // BUT inner still remembers count
counter(); // 2
counter(); // 3
```

**Why?** Because `inner` holds a reference to the `count` variable — not a copy.

---

## 4. The Lexical Environment

Every function execution creates a **Lexical Environment** object containing:
- **Environment Record** — all local variables
- **Reference to the outer environment**

When a closure is formed, the inner function carries a reference to the outer function's Lexical Environment — keeping it alive in memory.

---

## 5. Classic Examples

### Example 1 — Simple Counter
```js
function makeCounter() {
  let count = 0;
  return {
    increment: () => ++count,
    decrement: () => --count,
    value:     () => count
  };
}

const counter = makeCounter();
counter.increment(); // 1
counter.increment(); // 2
counter.decrement(); // 1
counter.value();     // 1
```

### Example 2 — Function Factory
```js
function multiplier(factor) {
  return (number) => number * factor;
}

const double = multiplier(2);
const triple = multiplier(3);

double(5); // 10
triple(5); // 15
```

### Example 3 — Data Encapsulation (Private Variables)
```js
function bankAccount(initialBalance) {
  let balance = initialBalance; // private — not accessible directly

  return {
    deposit:  (amt) => { balance += amt; console.log(`Balance: ${balance}`); },
    withdraw: (amt) => { balance -= amt; console.log(`Balance: ${balance}`); },
    getBalance: ()  => balance
  };
}

const account = bankAccount(1000);
account.deposit(500);   // Balance: 1500
account.withdraw(200);  // Balance: 1300
account.getBalance();   // 1300
console.log(account.balance); // undefined — private!
```

### Example 4 — setTimeout & Closures
```js
function greetAfterDelay(name) {
  setTimeout(function () {
    console.log(`Hello, ${name}!`); // name is captured via closure
  }, 2000);
}
greetAfterDelay('Alice'); // prints after 2 seconds
```

---

## 6. Common Pitfall — Closure in a Loop

### The Problem (var)
```js
for (var i = 1; i <= 3; i++) {
  setTimeout(function () {
    console.log(i); // prints 4, 4, 4 — NOT 1, 2, 3
  }, i * 1000);
}
```
**Why?** All callbacks share the **same** `i` variable. By the time they execute, the loop has ended and `i = 4`.

### Fix 1 — Use `let`
```js
for (let i = 1; i <= 3; i++) {  // let creates a new binding per iteration
  setTimeout(function () {
    console.log(i); // prints 1, 2, 3
  }, i * 1000);
}
```

### Fix 2 — IIFE (Immediately Invoked Function Expression)
```js
for (var i = 1; i <= 3; i++) {
  (function (j) {           // creates a new scope with j captured
    setTimeout(function () {
      console.log(j);       // prints 1, 2, 3
    }, j * 1000);
  })(i);
}
```

---

## 7. Real-World Use Cases

| Use Case | How Closures Help |
|---|---|
| **Module Pattern** | Encapsulate private state, expose public API |
| **Event Handlers** | Remember state between events |
| **Currying / Partial Application** | Pre-configure function arguments |
| **Memoization / Caching** | Cache results using a closed-over object |
| **React Hooks** | `useState`, `useEffect` rely on closures heavily |
| **setTimeout / async** | Capture variables for later async execution |

### Memoization Example
```js
function memoize(fn) {
  const cache = {};
  return function (n) {
    if (cache[n] !== undefined) {
      console.log('from cache');
      return cache[n];
    }
    cache[n] = fn(n);
    return cache[n];
  };
}

const factorial = memoize(function f(n) {
  return n <= 1 ? 1 : n * f(n - 1);
});

factorial(5); // computed: 120
factorial(5); // from cache: 120
```

---

## 8. Closures vs. Regular Functions

| Feature | Regular Function | Closure |
|---|---|---|
| Access to outer variables | Only during execution | Even after outer returns |
| Scope lifetime | Ends when function returns | Extends while inner function lives |
| Private state | Not possible | Possible |
| Memory usage | Lower | Slightly higher (scope kept alive) |

---

## 9. Memory Considerations

- Closures keep the outer scope **alive in memory** as long as the inner function exists.
- Be careful with **large data captured** in closures inside event listeners — can cause **memory leaks** if not properly removed.

```js
// Potential leak — listener captures large `data`
element.addEventListener('click', function handler() {
  doSomethingWith(data); // data stays in memory
});

// Fix — remove listener when no longer needed
element.removeEventListener('click', handler);
```

---

## 10. Interview Questions & Answers

**Q1: What is a closure?**
> A function along with its reference to the outer lexical environment. It allows inner functions to access outer scope variables even after the outer function has returned.

**Q2: What is the difference between `var` and `let` in closures inside loops?**
> `var` is function-scoped — all iterations share the same binding. `let` is block-scoped — each iteration creates a new binding.

**Q3: How do closures enable data privacy?**
> Variables declared in an outer function are not directly accessible from outside. Only the returned inner function has access, acting like private state.

**Q4: Can closures lead to memory leaks?**
> Yes, if a closure captures a large scope and is attached to a long-lived object (like a DOM event listener), the scope won't be garbage collected. Removing listeners and nullifying references helps.

**Q5: What is the output?**
```js
function x() {
  var i = 1;
  setTimeout(() => console.log(i), 3000);
  console.log('x executed');
}
x();
```
> Prints `'x executed'` immediately, then `1` after 3 seconds. The arrow function closes over `i`.

---

## 11. Key Takeaways

1. A closure = function + its outer lexical scope
2. The inner function **remembers** variables, not values
3. Created every time a function is created inside another function
4. Enables: private state, function factories, currying, memoization
5. Watch out for: loop pitfalls with `var`, memory leaks
