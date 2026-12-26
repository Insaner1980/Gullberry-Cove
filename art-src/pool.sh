#!/bin/bash
# Runs jobs from stdin ("name|prompt|ref1|ref2") four at a time.
cd "$(dirname "$0")" || exit 1
xargs -r -d '\n' -P 4 -n 1 bash -c 'IFS="|" read -r n p a b <<< "$1"; ./gen.sh "$n" "$p" ${a:+"$a"} ${b:+"$b"}' _
