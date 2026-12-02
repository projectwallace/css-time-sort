import { suite, test } from 'node:test'
import assert from 'node:assert/strict'
import { convert, compare } from './index.ts'

suite('convert', () => {
	test('weird casing', () => {
		// Weird, but valid casing
		assert.equal(convert('1Ms'), 1)
		assert.equal(convert('1MS'), 1)
		assert.equal(convert('1mS'), 1)
		assert.equal(convert('1S'), 1000)
	})

	test('float values (s)', () => {
		// Floats (with leading, and non-leading digits)
		assert.equal(convert('.1s'), 100)
		assert.equal(convert('.01s'), 10)
		assert.equal(convert('0.1s'), 100)
		assert.equal(convert('2.625s'), 2625)
	})

	test('float values (ms)', () => {
		// Floats (with leading, and non-leading digits)
		assert.equal(convert('.1ms'), 0.1)
		assert.equal(convert('.01ms'), 0.01)
		assert.equal(convert('0.1ms'), 0.1)
		assert.equal(convert('2.625ms'), 2.625)
	})

	test('zero values (s)', () => {
		assert.equal(convert('0s'), 0)
		assert.equal(convert('0.0s'), 0)
		assert.equal(convert('-0s'), -0)
		assert.equal(convert('-0.0s'), -0)
		assert.equal(convert('+0.0s'), 0)
	})

	test('zero values (ms)', () => {
		assert.equal(convert('0ms'), 0)
		assert.equal(convert('0.0ms'), 0)
		assert.equal(convert('-0ms'), -0)
		assert.equal(convert('-0.0ms'), -0)
		assert.equal(convert('+0.0ms'), 0)
	})

	test('negative integers (s)', () => {
		assert.equal(convert('-1s'), -1000)
		assert.equal(convert('-10s'), -10000)
		assert.equal(convert('-5s'), -5000)
	})

	test('negative integers (ms)', () => {
		assert.equal(convert('-1ms'), -1)
		assert.equal(convert('-10ms'), -10)
		assert.equal(convert('-5ms'), -5)
	})

	test('negative floats (s)', () => {
		assert.equal(convert('-.1s'), -100)
		assert.equal(convert('-.2s'), -200)
		assert.equal(convert('-.200s'), -200)
		assert.equal(convert('-3.14s'), -3140)
	})

	test('negative floats (ms)', () => {
		assert.equal(convert('-.1ms'), -0.1)
		assert.equal(convert('-.2ms'), -0.2)
		assert.equal(convert('-.200ms'), -0.2)
		assert.equal(convert('-3.14ms'), -3.14)
	})

	test('exotic notations (s)', () => {
		assert.equal(convert('2e3s'), 2_000_000)
		assert.equal(convert('+1e1s'), 10_000)
		assert.equal(convert('-3e5s'), -300_000_000)
		assert.equal(convert('-3.4e-2s'), -34)
	})

	test('exotic notations (ms)', () => {
		assert.equal(convert('2e3ms'), 2_000)
		assert.equal(convert('+1e1ms'), 10)
		assert.equal(convert('-3e5ms'), -300_000)
		assert.equal(convert('-3.4e-2ms'), -0.034)
	})

	test('converts `var(--foo)`', () => {
		// Converts `var(--foo)`
		assert.equal(convert('var(--foo)'), Number.MAX_SAFE_INTEGER - 1)
		assert.equal(convert('var(--foo, var(--test))'), Number.MAX_SAFE_INTEGER - 1)
		assert.equal(convert('var(--foo, 1s)'), Number.MAX_SAFE_INTEGER - 1)
		assert.equal(convert('var(--foo, 1ms)'), Number.MAX_SAFE_INTEGER - 1)
	})

	test('converts unprocessable values', () => {
		// Converts unprocessable values
		assert.equal(convert('fooms'), Number.MAX_SAFE_INTEGER)
		assert.equal(convert('bars'), Number.MAX_SAFE_INTEGER)
	})
})

suite('compare', () => {
	test('it sorts time', () => {
		assert.deepEqual(['2s', '1s'].sort(compare), ['1s', '2s'])
		assert.deepEqual(['2ms', '1ms'].sort(compare), ['1ms', '2ms'])
		assert.deepEqual(['.002s', '10ms'].sort(compare), ['.002s', '10ms'])
		assert.deepEqual(['-1s', '1s', '-2ms', '2s'].sort(compare), ['-1s', '-2ms', '1s', '2s'])
	})

	test('it sorts same-value ms before s', () => {
		assert.deepEqual(['1s', '1000ms'].sort(compare), ['1000ms', '1s'])
		assert.deepEqual(['.001s', '1ms'].sort(compare), ['1ms', '.001s'])
		assert.deepEqual(['0s', '0ms'].sort(compare), ['0ms', '0s'])
		assert.deepEqual(['2s', '2000ms'].sort(compare), ['2000ms', '2s'])
		assert.deepEqual(['100ms', '0.1s'].sort(compare), ['100ms', '0.1s'])
	})

	test('it sorts `var(--foo)` after 1s', () => {
		assert.deepEqual(['1s', 'var(--foo)'].sort(compare), ['1s', 'var(--foo)'])
	})

	test('it sorts `var(--foo)` before XXXXXms', () => {
		assert.deepEqual(['XXXXXms', 'var(--foo)'].sort(compare), ['var(--foo)', 'XXXXXms'])
	})
})
