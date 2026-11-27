import asyncio, json, time
import httpx

BASE_URL = "http://127.0.0.1:8000"

async def main():
    async with httpx.AsyncClient() as client:
        # health check
        r = await client.get(f"{BASE_URL}/health")
        print("Health:", r.json())
        # start workflow
        r = await client.post(f"{BASE_URL}/workflows")
        workflow = r.json()
        workflow_id = workflow["workflow_id"]
        print("Started workflow", workflow_id)
        # poll until approval needed
        while True:
            r = await client.get(f"{BASE_URL}/workflows/{workflow_id}")
            state = r.json()
            statuses = state.get("node_statuses", {})
            print("Statuses:", statuses)
            if statuses.get("approval") == "awaiting_approval":
                # approve
                approval_resp = await client.patch(
                    f"{BASE_URL}/workflows/{workflow_id}/approval",
                    json={"approved": True},
                )
                print("Approved response", approval_resp.json())
            if statuses.get("report") == "success":
                print("Workflow completed successfully")
                print("Final state data:", state.get("data"))
                break
            await asyncio.sleep(1)

if __name__ == "__main__":
    asyncio.run(main())
