/**
 * AST Visitor - traverse and collect information from AST
 */

import traverse from '@babel/traverse';
import { NodePath } from '@babel/traverse';
import { File, Function as BabelFunction } from '@babel/types';

// Handle default export in ESM
const traverseFunc = typeof traverse === 'function' ? traverse : (traverse as any).default;

export interface FunctionInfo {
  name: string;
  line: number;
  column: number;
  node: NodePath<BabelFunction>;
}

export class ASTVisitor {
  /**
   * Find all functions in the AST
   */
  findFunctions(ast: File): FunctionInfo[] {
    const functions: FunctionInfo[] = [];
    const self = this;

    traverseFunc(ast, {
      FunctionDeclaration(path: NodePath) {
        functions.push(self.extractFunctionInfo(path as NodePath<BabelFunction>));
      },
      FunctionExpression(path: NodePath) {
        functions.push(self.extractFunctionInfo(path as NodePath<BabelFunction>));
      },
      ArrowFunctionExpression(path: NodePath) {
        functions.push(self.extractFunctionInfo(path as NodePath<BabelFunction>));
      },
      ClassMethod(path: NodePath) {
        functions.push(self.extractFunctionInfo(path as NodePath<BabelFunction>));
      },
    });

    return functions;
  }

  /**
   * Extract function information
   */
  private extractFunctionInfo(path: NodePath<BabelFunction>): FunctionInfo {
    const node = path.node;
    const loc = node.loc?.start || { line: 0, column: 0 };

    let name = 'anonymous';

    if ('id' in node && node.id) {
      name = node.id.name;
    } else if (path.parent.type === 'VariableDeclarator' && 'name' in path.parent.id) {
      name = (path.parent.id as { name: string }).name;
    } else if (
      path.parent.type === 'ClassMethod' ||
      path.parent.type === 'ObjectMethod' ||
      path.parent.type === 'ObjectProperty'
    ) {
      const key = (path.parent as { key?: { name?: string } }).key;
      if (key && 'name' in key) {
        name = key.name || 'anonymous';
      }
    }

    return {
      name,
      line: loc.line,
      column: loc.column,
      node: path,
    };
  }

  /**
   * Count statements in a function
   */
  countStatements(functionPath: NodePath<BabelFunction>): number {
    let count = 0;

    functionPath.traverse({
      Statement(path: NodePath) {
        if (path.isFunctionDeclaration() && path !== functionPath) {
          return;
        }
        count++;
      },
    });

    return count;
  }

  /**
   * Calculate maximum nesting depth
   */
  calculateNestingDepth(node: NodePath): number {
    let maxDepth = 0;

    const visitor = (path: NodePath, currentDepth: number) => {
      if (
        path.isIfStatement() ||
        path.isForStatement() ||
        path.isWhileStatement() ||
        path.isDoWhileStatement() ||
        path.isSwitchStatement() ||
        path.isTryStatement()
      ) {
        currentDepth++;
        maxDepth = Math.max(maxDepth, currentDepth);
      }

      path.traverse({
        enter(childPath: NodePath) {
          visitor(childPath, currentDepth);
          childPath.skip();
        },
      });
    };

    node.traverse({
      enter(path: NodePath) {
        visitor(path, 0);
        path.skip();
      },
    });

    return maxDepth;
  }
}
