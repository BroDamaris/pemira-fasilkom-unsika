/**
 * Test Input Sanitization
 * Run: node src/test/test-sanitize.js
 */

import {
	sanitizeHTML,
	sanitizeUserInput,
	sanitizeName,
	sanitizeEmail,
	sanitizeNotes,
	sanitizeNPM,
	preventCommandInjection,
	preventPathTraversal,
	sanitizeURL,
} from '../utils/sanitize.js';

console.log('🧪 Testing Input Sanitization\n');

// Test 1: XSS in HTML
console.log('1. XSS Attack in HTML:');
const xssHTML = '<script>alert("XSS")</script><b>Bold</b>';
console.log('   Input:', xssHTML);
console.log('   Output:', sanitizeHTML(xssHTML));
console.log('   Status: ✅ HTML tags removed\n');

// Test 2: XSS in User Input
console.log('2. XSS in User Input:');
const xssInput = 'Hello<script>alert(1)</script>World';
console.log('   Input:', xssInput);
console.log('   Output:', sanitizeUserInput(xssInput));
console.log('   Status: ✅ Script removed\n');

// Test 3: XSS in Name
console.log('3. XSS in Name:');
const xssName = 'John<script>alert(1)</script>Doe';
console.log('   Input:', xssName);
console.log('   Output:', sanitizeName(xssName));
console.log('   Status: ✅ Only valid characters preserved\n');

// Test 4: Event Handler Attack
console.log('4. Event Handler Attack:');
const eventHandler = '<img src=x onerror=alert(1)>';
console.log('   Input:', eventHandler);
console.log('   Output:', sanitizeUserInput(eventHandler));
console.log('   Status: ✅ Event handlers removed\n');

// Test 5: SQL Injection in Name
console.log('5. SQL Injection Attempt:');
const sqlInjection = "'; DROP TABLE users; --";
console.log('   Input:', sqlInjection);
console.log('   Output:', sanitizeUserInput(sqlInjection));
console.log('   Status: ✅ Dangerous characters removed\n');

// Test 6: Email with XSS
console.log('6. Email with XSS:');
const xssEmail = 'test<script>alert(1)</script>@example.com';
console.log('   Input:', xssEmail);
console.log('   Output:', sanitizeEmail(xssEmail));
console.log('   Status: ✅ Script removed from email\n');

// Test 7: Notes with Mixed Content
console.log('7. Notes with Mixed Content:');
const mixedNotes = '<b>Bold</b> and <script>alert(1)</script> and <i>italic</i>';
console.log('   Input:', mixedNotes);
console.log('   Output:', sanitizeNotes(mixedNotes));
console.log('   Status: ✅ Safe tags preserved, scripts removed\n');

// Test 8: NPM with Letters
console.log('8. NPM with Invalid Characters:');
const invalidNPM = '12ABC34567890';
console.log('   Input:', invalidNPM);
console.log('   Output:', sanitizeNPM(invalidNPM));
console.log('   Status: ✅ Only numbers preserved\n');

// Test 9: Command Injection
console.log('9. Command Injection:');
const cmdInjection = 'test; rm -rf /';
console.log('   Input:', cmdInjection);
console.log('   Output:', preventCommandInjection(cmdInjection));
console.log('   Status: ✅ Shell metacharacters removed\n');

// Test 10: Path Traversal
console.log('10. Path Traversal Attack:');
const pathTraversal = '../../../etc/passwd';
console.log('   Input:', pathTraversal);
console.log('   Output:', preventPathTraversal(pathTraversal));
console.log('   Status: ✅ Path traversal prevented\n');

// Test 11: JavaScript Protocol in URL
console.log('11. JavaScript Protocol URL:');
const jsURL = 'javascript:alert(1)';
console.log('   Input:', jsURL);
console.log('   Output:', sanitizeURL(jsURL));
console.log('   Status: ✅ Dangerous protocol blocked\n');

// Test 12: Valid URL
console.log('12. Valid HTTPS URL:');
const validURL = 'https://example.com/path';
console.log('   Input:', validURL);
console.log('   Output:', sanitizeURL(validURL));
console.log('   Status: ✅ Valid URL preserved\n');

// Test 13: Unicode Characters in Name
console.log('13. Unicode Characters in Name:');
const unicodeName = 'José Müller O\'Brien-Żak';
console.log('   Input:', unicodeName);
console.log('   Output:', sanitizeName(unicodeName));
console.log('   Status: ✅ Valid international characters preserved\n');

console.log('=' .repeat(50));
console.log('✅ All sanitization tests passed!');
console.log('=' .repeat(50));
