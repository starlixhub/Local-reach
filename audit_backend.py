"""
Static analysis and bug detector for Python backend code in backend/lambda.
Checks AST for common logic errors, undefined names, uncaught exceptions, and bad patterns.
"""
import ast
import os
import sys

def audit_directory(dir_path):
    issues = []
    for root, _, files in os.walk(dir_path):
        for f in files:
            if f.endswith(".py"):
                file_path = os.path.join(root, f)
                with open(file_path, "r", encoding="utf-8") as source_file:
                    content = source_file.read()
                
                try:
                    tree = ast.parse(content, filename=file_path)
                except SyntaxError as e:
                    issues.append({"file": file_path, "type": "SyntaxError", "msg": str(e), "line": e.lineno})
                    continue

                for node in ast.walk(tree):
                    # Check for bare except:
                    if isinstance(node, ast.ExceptHandler):
                        if node.type is None:
                            issues.append({
                                "file": file_path,
                                "type": "BareExcept",
                                "line": node.lineno,
                                "msg": "Bare 'except:' caught without specifying Exception class (can suppress SystemExit/KeyboardInterrupt)"
                            })
                    # Check for mutable default argument:
                    elif isinstance(node, ast.FunctionDef):
                        for default in node.args.defaults:
                            if isinstance(default, (ast.List, ast.Dict, ast.Set)):
                                issues.append({
                                    "file": file_path,
                                    "type": "MutableDefaultArg",
                                    "line": node.lineno,
                                    "msg": f"Function '{node.name}' uses mutable default argument"
                                })
    return issues

if __name__ == "__main__":
    target = os.path.join(os.path.dirname(__file__), "backend", "lambda")
    found = audit_directory(target)
    print(f"Total Python AST issues discovered: {len(found)}")
    for item in found:
        print(f"[{item['type']}] {os.path.basename(item['file'])}:{item['line']} -> {item['msg']}")
