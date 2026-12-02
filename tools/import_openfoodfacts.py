"""The unfiltered food-dataset importer is disabled for this curated catalog."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TARGET_PRODUCTS = 7


def main():
    print("No catalog changes made. Keep the reviewed English and halal-labelled product entries.")


if __name__ == "__main__":
    main()
