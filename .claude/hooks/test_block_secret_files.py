#!/usr/bin/env python3
"""Tests for block_secret_files.py. Run: python3 .claude/hooks/test_block_secret_files.py"""
import unittest
from pathlib import Path
import importlib.util

spec = importlib.util.spec_from_file_location("hook", Path(__file__).with_name("block_secret_files.py"))
hook = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hook)


class BlockSecretFiles(unittest.TestCase):
    def test_blocks_env_files(self):
        for cmd in ["cat .env", "cat .env.local", "grep KEY ./.env.production", "less web/.env",
                    'cat ".env"', "head<.env", "cp .env.local /tmp/x", "source .env",
                    "cat .ENV.LOCAL", r"cat \.env", "cat {.env,x}", "cat x,.env", "cat ~.env",
                    "cat .en''v.local", "node -p \"require('dotenv').config().parsed\""]:
            self.assertTrue(hook.blocked(cmd), cmd)

    def test_blocks_pem_files(self):
        for cmd in ["cat localhost-key.pem", "openssl x509 -in localhost.pem", "cat KEY.PEM"]:
            self.assertTrue(hook.blocked(cmd), cmd)

    def test_allows_ordinary_commands(self):
        for cmd in ['grep -rn "process.env" src', "npm run lint", "git status",
                    "echo $NODE_ENV", "ls -la src/lib", "git diff -- src/env.ts"]:
            self.assertFalse(hook.blocked(cmd), cmd)


if __name__ == "__main__":
    unittest.main()
