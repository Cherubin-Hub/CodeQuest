## Managing Files & Permissions
- `cp src dst` copies files (`cp -r` for directories); `mv src dst` moves or renames.
- `rm file` deletes files; `rm -rf dir` removes directories recursively without prompting.
- `cat`, `head -n N`, `tail -n N`, and `wc -l` inspect file contents and line counts.
- `chmod +x script.sh` or `chmod 755 script.sh` grants execute permissions (`600` = owner read/write only).
- `ln -s target link` creates symlinks; `readlink -f`, `basename`, and `dirname` resolve paths.
