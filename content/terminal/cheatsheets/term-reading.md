## Reading Existing Shell Projects
- Start at the entry script (`main.sh`, `cli.sh`) and trace every `bash lib/...` or `./bin/...` call.
- Check file permissions (`chmod +x`) when `./script.sh` fails with exit code `126`.
- Verify field delimiters (`cut -d,`) and regex filters (`grep`) against real sample data files.
