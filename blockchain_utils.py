from web3 import Web3
import hashlib
import os
GANACHE_URL = os.getenv("GANACHE_URL", "http://127.0.0.1:7545")
w3 = Web3(Web3.HTTPProvider(GANACHE_URL))
if not w3.is_connected():
    raise Exception(" Ganache not connected")
def get_account():
    accounts = w3.eth.accounts
    if not accounts:
        raise Exception(" No Ganache accounts available")
    return accounts[0]
def store_hash_on_blockchain(file_bytes: bytes):
    account = get_account()
    image_hash = hashlib.sha256(file_bytes).hexdigest()
    nonce = w3.eth.get_transaction_count(account, "pending")
    tx = {
        "from": account,
        "to": account,  
        "value": 0,
        "gas": 200000,
        "gasPrice": w3.to_wei(20, "gwei"),
        "nonce": nonce,
        "data": w3.to_hex(text=image_hash)
    }
    tx_hash = w3.eth.send_transaction(tx)
    receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
    return {
        "image_hash": image_hash,
        "transaction_hash": tx_hash.hex(),
        "block_number": receipt.blockNumber
    }
