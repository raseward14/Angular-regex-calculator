import { Component, signal, computed, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AppOpenCloseComponent } from '../app-open-close/app-open-close.component';
import { StringSearchComponent } from './string-search/string-search.component';
import { StringMethodsComponent } from './string-methods/string-methods.component';

@Component({
  selector: 'app-strings',
  imports: [FormsModule, AppOpenCloseComponent, StringSearchComponent, StringMethodsComponent],
  standalone: true,
  templateUrl: './strings.component.html',
  styleUrl: './strings.component.css',
})
export class StringsComponent {
  calculatedOperation = signal('');
  userInput = signal('');
  position = signal(0);
  string = signal('');
  startPosition = signal(0);
  endPosition = signal(0);
  count = signal(0);
  newString = signal('');

  itemsList: string[] = ['JS String Methods', 'JS String Search'];

  messageReceived(operation: string) {
    this.calculatedOperation.set(operation);
  }

  parseInput(input: string): string | RegExp {
    // Check if the string starts with '/' and ends with '/flags' (e.g., /locate/i)
    const regexMatch = input.match(/^\/(.+)\/([gimsuy]*)$/);

    if (regexMatch) {
      const pattern = regexMatch[1];
      const flags = regexMatch[2];

      try {
        // Attempt to construct a real RegExp object
        return new RegExp(pattern, flags);
      } catch (e) {
        // If the user typed invalid regex (like /[a-z/), fall back to a plain string
        console.warn('Invalid regex syntax, treating as literal string:', e);
        return input;
      }
    }

    console.log('input is not a regex literal, treating as plain string:', input);
    // Not formatted like a regex literal, return as a standard string
    return input;
  }

  hasStartAndLengthPositions = computed(() => {
    console.log('calculated operation: ', this.calculatedOperation());
    if (!this.calculatedOperation()) {
      return false;
    } else if (!this.calculatedOperation().includes('start, length')) {
      return false;
    }
    return true;
  });

  hasStartAndEndPositions = computed(() => {
    console.log('calculated operation: ', this.calculatedOperation());
    if (!this.calculatedOperation()) {
      return false;
    } else if (!this.calculatedOperation().includes('start, end')) {
      return false;
    }
    return true;
  });

  hasPositionParameter = computed(() => {
    if (!this.calculatedOperation()) {
      return false;
    } else if (!this.calculatedOperation().includes('position')) {
      return false;
    }
    return true;
  });

  hasStringParameter = computed(() => {
    if (!this.calculatedOperation()) {
      return false;
    } else if (!this.calculatedOperation().includes('(string)')) {
      return false;
    }
    return true;
  });

  hasLengthAndStringParameter = computed(() => {
    if (!this.calculatedOperation()) {
      return false;
    } else if (!this.calculatedOperation().includes('(length, "string")')) {
      return false;
    }
    return true;
  });

  hasCountParameter = computed(() => {
    if (!this.calculatedOperation()) {
      return false;
    } else if (!this.calculatedOperation().includes('count')) {
      return false;
    }
    return true;
  });

  hasMultipleStringParameters = computed(() => {
    if (!this.calculatedOperation()) {
      return false;
    } else if (!this.calculatedOperation().includes('("old string", "new string")')) {
      return false;
    }
    return true;
  });

  resolvedOperation = computed(() => {
    let method = this.calculatedOperation();
    console.log('resolved operation method: ', method);
    if (method === 'length') {
      return 'text.length';
    }

    if (method.includes('(position)')) {
      return 'text.' + method.replace('position', this.position().toString());
    }

    if (method.includes('(string)')) {
      return 'text.' + method.replace('string', `"${this.string().toString()}"`);
    }

    if (method.includes('(start, end)')) {
      return (
        'text.' + method.replace('start, end', `${this.startPosition()}, ${this.endPosition()}`)
      );
    }

    if (method.includes('(start, length)')) {
      return (
        'text.' + method.replace('start, length', `${this.startPosition()}, ${this.endPosition()}`)
      );
    }

    if (method.includes('[position]')) {
      return 'text' + method.replace('position', this.position().toString());
    }

    if (method.includes('(length, "string")')) {
      return (
        'text' + method.replace('length, "string"', `${this.endPosition()}, "${this.string()}"`)
      );
    }

    if (method.includes('(count)')) {
      return 'text.' + method.replace('count', this.count().toString());
    }

    if (method.includes('("old string", "new string")')) {
      return (
        'text.' +
        method.replace(
          '("old string", "new string")',
          `("${this.string()}", "${this.newString()}")`,
        )
      );
    }

    // fallback for methods that don't require parameters
    return 'text.' + method;
  });

  calculatedResult = computed(() => {
    const posNum = Number(this.position());
    const stringValue = String(this.string());
    const startNum = Number(this.startPosition());
    const endNum = Number(this.endPosition());
    const countNum = Number(this.count());
    const newStringValue = String(this.newString());
    const userInput = String(this.userInput());
    switch (this.calculatedOperation()) {
      case 'length':
        return userInput.length;
      case 'at(position)':
        return userInput.at(posNum);
      case 'charAt(position)':
        return userInput.charAt(posNum);
      case 'charCodeAt(position)':
        return userInput.charCodeAt(posNum);
      case 'codePointAt(position)':
        return userInput.codePointAt(posNum);
      case '[position]':
        return userInput[posNum];
      case 'concat(string)':
        return userInput.concat(stringValue);
      case 'slice(start, end)':
        return userInput.slice(startNum, endNum);
      case 'substring(start, end)':
        return userInput.substring(startNum, endNum);
      case 'substr(start, length)':
        return userInput.substr(startNum, endNum);
      case 'toUpperCase()':
        return userInput.toUpperCase();
      case 'toLowerCase()':
        return userInput.toLowerCase();
      case 'isWellFormed()':
        return userInput.isWellFormed();
      case 'toWellFormed()':
        return userInput.toWellFormed();
      case 'trim()':
        return userInput.trim();
      case 'trimStart()':
        return userInput.trimStart();
      case 'trimEnd()':
        return userInput.trimEnd();
      case 'padStart(length, "string")':
        return userInput.padStart(endNum, stringValue);
      case 'padEnd(length, "string")':
        return userInput.padEnd(endNum, stringValue);
      case 'repeat(count)':
        return userInput.repeat(countNum);
      case 'replace("old string", "new string")':
        return userInput.replace(stringValue, newStringValue);
      case 'replaceAll("old string", "new string")':
        return userInput.replaceAll(stringValue, newStringValue);
      case 'split(string)':
        let splitResult = JSON.stringify(userInput.split(stringValue));
        return splitResult;
      case 'indexOf(string)':
        return userInput.indexOf(stringValue);
      case 'lastIndexOf(string)':
        return userInput.lastIndexOf(stringValue);
      case 'search(string)':
        // call helper method to see if the string matches /pattern/flags
        const parsedInput = this.parseInput(stringValue);
        return userInput.search(parsedInput);
      case 'match(string)':
        const parsedInputMatch = this.parseInput(stringValue);
        return userInput.match(parsedInputMatch);
      case 'matchAll(string)':
        const parsedInputMatchAll = this.parseInput(stringValue);
        if (parsedInputMatchAll instanceof RegExp && !parsedInputMatchAll.global) {
          return 'ERROR TypeError: The global flag (g) must be set for matchAll with a regular expression.';
        } else if (parsedInputMatchAll instanceof RegExp && parsedInputMatchAll.global) {
          return [...userInput.matchAll(parsedInputMatchAll as RegExp)];
        } else if (typeof parsedInputMatchAll === 'string' && parsedInputMatchAll.length > 0) {
          return [...userInput.matchAll(parsedInputMatchAll as any)];
        } else {
          return '';
        }
      default:
        return '';
    }
  });
}
