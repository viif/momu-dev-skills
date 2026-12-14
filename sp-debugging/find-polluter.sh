#!/usr/bin/env bash
# 二分查找脚本：找出哪个测试造出了不该有的文件/状态
# 用法：./find-polluter.sh <file_or_dir_to_check> <test_pattern>
# 示例：./find-polluter.sh '.git' 'src/**/*.test.ts'

set -e

if [ $# -ne 2 ]; then
  echo "用法：$0 <file_to_check> <test_pattern>"
  echo "示例：$0 '.git' 'src/**/*.test.ts'"
  exit 1
fi

POLLUTION_CHECK="$1"
TEST_PATTERN="$2"

echo "🔍 正在查找会创建以下内容的测试：$POLLUTION_CHECK"
echo "测试匹配模式：$TEST_PATTERN"
echo ""

# 取测试文件列表（find . 输出的路径带 ./ 前缀，所以匹配模式允许
# 带或不带前导 ./）
TEST_PATTERN="${TEST_PATTERN#./}"
# find -path 无法让 '**/' 匹配零层目录，所以 src/**/*.test.ts 这样的
# 模式会漏掉 src/top.test.ts；因此也试一遍把 '**/' 折叠掉的模式，
# 覆盖直接位于基目录下的文件。
TEST_FILES=$(find . \( -path "./$TEST_PATTERN" -o -path "./${TEST_PATTERN//\*\*\//}" \) | sort -u)
if [ -z "$TEST_FILES" ]; then
  TOTAL=0
else
  TOTAL=$(printf '%s\n' "$TEST_FILES" | wc -l | tr -d ' ')
fi

echo "共找到 $TOTAL 个测试文件"
echo ""

COUNT=0
for TEST_FILE in $TEST_FILES; do
  COUNT=$((COUNT + 1))

  # 污染已经存在就跳过
  if [ -e "$POLLUTION_CHECK" ]; then
    echo "⚠️  跑第 $COUNT/$TOTAL 个测试之前污染就已存在"
    echo "   跳过：$TEST_FILE"
    continue
  fi

  echo "[$COUNT/$TOTAL] 正在测试：$TEST_FILE"

  # 跑这个测试
  npm test "$TEST_FILE" > /dev/null 2>&1 || true

  # 检查是否出现了污染
  if [ -e "$POLLUTION_CHECK" ]; then
    echo ""
    echo "🎯 找到污染源了！"
    echo "   测试：$TEST_FILE"
    echo "   创建了：$POLLUTION_CHECK"
    echo ""
    echo "污染详情："
    ls -la "$POLLUTION_CHECK"
    echo ""
    echo "继续排查："
    echo "  npm test $TEST_FILE    # 只跑这个测试"
    echo "  cat $TEST_FILE         # 看测试代码"
    exit 1
  fi
done

echo ""
echo "✅ 没找到污染源——所有测试都是干净的！"
exit 0
