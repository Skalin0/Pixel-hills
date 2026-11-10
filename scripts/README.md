# Score comparison

This reads the test-score file from the researcher dashboard and compares the lab group with the textbook group.

The file must be named `pixel-hills-tests.csv`, or you can pass that file directly. It is the **Test scores** download. The columns the script uses are `participant_id`, `group`, `pre_score`, `post_score`, and `gain`. Gain is the post score minus the pre score. Empty cells are ignored. Practice tests are not in this file.

Install the two libraries once, from the project folder:

```bash
python3 -m pip install -r scripts/requirements.txt
python3 scripts/analysis.py path/to/downloaded/folder
```

You can also point it at the file:

```bash
python3 scripts/analysis.py ~/Downloads/pixel-hills-tests.csv
```

The script prints:

- how many students are in each group, and the mean and sample standard deviation of the pre-test, post-test, and gain
- a Shapiro-Wilk test on the gain scores in each group (this needs at least 3 gains)
- Welch's independent-samples t-test when both gain samples look normal at alpha 0.05
- a Mann-Whitney U test when a sample is small or does not look normal
- Cohen's d for the gain, calculated as the lab mean minus the control mean

Welch's test is the t-test used here because the two groups may not have the same variance. A positive Cohen's d means the lab group gained more than the textbook group.

Keep the downloaded files private. The survey file can contain a comment that names a student. Do not commit the CSV files.
