from datasets import load_dataset
import time

print("Attempting to load wikimedia/wikipedia (Italian) dataset (streaming)...")
start_time = time.time()
try:
    # Try a recent date for Italian
    dataset = load_dataset("wikimedia/wikipedia", "20231101.it", split="train", streaming=True)
    print("Dataset object created.")
    
    iterator = iter(dataset)
    print("Iterator created. Fetching first example...")
    
    first_example = next(iterator)
    print(f"First example fetched in {time.time() - start_time:.2f}s")
    print(f"Text length: {len(first_example['text'])}")
    print("Success with wikimedia/wikipedia!")
except Exception as e:
    print(f"FAILED wikimedia/wikipedia: {e}")
    import traceback
    traceback.print_exc()
