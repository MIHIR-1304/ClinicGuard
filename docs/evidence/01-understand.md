# 1 · Understand

## Problem

Small clinic workflow tools can accept operationally inconsistent records that are hard to spot in a dashboard: reversed appointment times, overlapping clinician slots, over-discounts, invoice arithmetic drift, negative balances, and lab orders pointing to missing patients.

## User

The first audience is a developer, QA analyst, or operations lead who needs to reproduce a workflow defect without touching production patient data.

## Boundaries

ClinicGuard checks operational consistency only. It does not evaluate diagnoses, treatment, medical coding, or legal compliance. Every bundled record is explicitly synthetic.

## Success signal

A reviewer can run the demo, select a finding, understand expected versus actual behavior, replay the case, and export a compact report without setup or credentials.
