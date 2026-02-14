// Simple example file
function add(a, b) {
  return a + b;
}

function greet(name) {
  if (name) {
    return `Hello, ${name}!`;
  }
  return 'Hello, stranger!';
}

module.exports = { add, greet };
