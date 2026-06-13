// ============================================================
//  JavaScript Closures — Live Demo Examples
//  Run each section in the browser console or Node.js
// ============================================================

// ── EXAMPLE 1: Basic Closure ────────────────────────────────
console.log('── EXAMPLE 1: Basic Closure ──');

function outer() {
  let count = 0;
  return function inner() {
    count++;
    console.log('count:', count);
  };
}

const counter = outer(); // outer() has finished
counter(); // 1
counter(); // 2
counter(); // 3  ← count is remembered!


// ── EXAMPLE 2: Function Factory ─────────────────────────────
console.log('\n── EXAMPLE 2: Function Factory ──');

function multiplier(factor) {
  return (number) => number * factor; // closes over `factor`
}

const double = multiplier(2);
const triple = multiplier(3);

console.log(double(5));  // 10
console.log(triple(5));  // 15
console.log(double(9));  // 18


// ── EXAMPLE 3: Data Encapsulation (Private Variables) ───────
console.log('\n── EXAMPLE 3: Bank Account (Private State) ──');

function bankAccount(initialBalance) {
  let balance = initialBalance; // private — cannot be accessed directly

  return {
    deposit(amt)  { balance += amt; console.log('Balance:', balance); },
    withdraw(amt) { balance -= amt; console.log('Balance:', balance); },
    getBalance()  { return balance; }
  };
}

const acc = bankAccount(1000);
acc.deposit(500);            // Balance: 1500
acc.withdraw(200);           // Balance: 1300
console.log(acc.getBalance()); // 1300
console.log(acc.balance);    // undefined — truly private!


// ── EXAMPLE 4: setTimeout with Closure ──────────────────────
console.log('\n── EXAMPLE 4: setTimeout ──');

function x() {
  var i = 1;
  setTimeout(function () {
    console.log('i after 1s:', i); // closure over i
  }, 1000);
  console.log('x executed synchronously');
}
x();
// x executed synchronously  → immediate
// i after 1s: 1             → after 1 second


// ── EXAMPLE 5: The Loop Pitfall ─────────────────────────────
console.log('\n── EXAMPLE 5: Loop Pitfall ──');

// PROBLEM — var shares one binding
console.log('With var (broken):');
for (var i = 1; i <= 3; i++) {
  setTimeout(function () {
    console.log('var loop:', i); // prints 4, 4, 4
  }, i * 200);
}

// FIX 1 — let creates a new binding per iteration
console.log('With let (fixed):');
for (let j = 1; j <= 3; j++) {
  setTimeout(function () {
    console.log('let loop:', j); // prints 1, 2, 3
  }, j * 200 + 1000); // offset to separate from var output
}

// FIX 2 — IIFE wraps each iteration
for (var k = 1; k <= 3; k++) {
  (function (n) {
    setTimeout(function () {
      console.log('IIFE loop:', n); // prints 1, 2, 3
    }, n * 200 + 2000);
  })(k);
}


// ── EXAMPLE 6: Memoization ──────────────────────────────────
console.log('\n── EXAMPLE 6: Memoization ──');

function memoize(fn) {
  const cache = {}; // closed over by the returned function

  return function (n) {
    if (cache[n] !== undefined) {
      console.log(`  [cache hit] ${n}`);
      return cache[n];
    }
    console.log(`  [computing] ${n}`);
    cache[n] = fn(n);
    return cache[n];
  };
}

const factorial = memoize(function f(n) {
  return n <= 1 ? 1 : n * f(n - 1);
});

console.log(factorial(5)); // computed → 120
console.log(factorial(5)); // cache hit → 120
console.log(factorial(3)); // computed → 6


// ── EXAMPLE 7: Counter with Multiple Closures ───────────────
console.log('\n── EXAMPLE 7: Shared vs Independent Closures ──');

function makeCounter(start = 0) {
  let count = start;
  return {
    increment: () => ++count,
    decrement: () => --count,
    reset:     () => { count = start; return count; },
    value:     () => count
  };
}

const c1 = makeCounter(0);
const c2 = makeCounter(10); // independent closure

c1.increment(); // 1
c1.increment(); // 2
c2.increment(); // 11  ← independent of c1

console.log('c1:', c1.value()); // 2
console.log('c2:', c2.value()); // 11
c1.reset();
console.log('c1 after reset:', c1.value()); // 0


// ── EXAMPLE 8: Currying with Closures ───────────────────────
console.log('\n── EXAMPLE 8: Currying ──');

function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn(...args);
    }
    return function (...moreArgs) {
      return curried(...args, ...moreArgs);
    };
  };
}

const add = (a, b, c) => a + b + c;
const curriedAdd = curry(add);

console.log(curriedAdd(1)(2)(3)); // 6
console.log(curriedAdd(1, 2)(3)); // 6
console.log(curriedAdd(1)(2, 3)); // 6


// ── EXAMPLE 9: Module Pattern ───────────────────────────────
console.log('\n── EXAMPLE 9: Module Pattern ──');

const cartModule = (function () {
  const items = []; // private

  return {
    addItem(item) {
      items.push(item);
      console.log(`Added: ${item}`);
    },
    removeItem(item) {
      const idx = items.indexOf(item);
      if (idx > -1) items.splice(idx, 1);
      console.log(`Removed: ${item}`);
    },
    getItems() {
      return [...items]; // return a copy
    },
    total() {
      return items.length;
    }
  };
})();

cartModule.addItem('Apple');
cartModule.addItem('Banana');
cartModule.addItem('Orange');
cartModule.removeItem('Banana');
console.log('Cart:', cartModule.getItems()); // ['Apple', 'Orange']
console.log('Total:', cartModule.total());   // 2
