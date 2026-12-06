#!/bin/sh
# Regenerates the clean-path copies (/quiz/ and /quiz-host/) from the two source
# pages. Run this after editing quiz.html or quiz-host.html.
set -e
cd "$(dirname "$0")"
mkdir -p quiz quiz-host
cp quiz.html quiz/index.html
# The host copy sits one folder deeper, so the vendored QR script moves up a level.
sed 's#src="vendor/qrcode.min.js"#src="../vendor/qrcode.min.js"#' quiz-host.html > quiz-host/index.html
echo "rebuilt quiz/index.html and quiz-host/index.html"
