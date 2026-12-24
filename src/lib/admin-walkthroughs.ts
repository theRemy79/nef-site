import type { GuideWalkthrough } from "./admin-guide";
const step = (
  title: string,
  instruction: string,
  image?: string,
  caption?: string,
) => ({ title, instruction, image, caption });
/** Screens show local mock/training records. They are documentation, not a record of approvals. */
export const adminWalkthroughs: Record<string, GuideWalkthrough> = {
  advertisers: {
    title: "Add a company to the advertiser directory",
    goal: "Keep one company record separate from its individual advertising flights.",
    steps: [
      step(
        "Create the advertiser",
        "Open Advertising → Advertisers → Create new. Enter the company name, contact email and optional linked account. Add useful internal notes. Leave Demo off for a real client.",
      ),
      step(
        "Review and save",
        "Keep Active on when the company is allowed to deliver approved campaigns, then Save. Mock companies remain marked Demo and must not be repurposed as real clients.",
        "advertiser.webp",
        "The training form shows an illustrative company. No sponsorship is implied.",
      ),
      step(
        "Create campaigns under it",
        "Select this company in each Campaign. Campaign User is the paying account and must be assigned explicitly before commercial checkout; linking an advertiser alone is not a payment.",
      ),
    ],
    result:
      "The company can be reused across display flights, destination packages and future schedules.",
  },
  placements: {
    title: "Check a placement and its required artwork",
    goal: "Confirm which space is being sold and what files the advertiser must supply.",
    steps: [
      step(
        "Open the inventory record",
        "Open Advertising → Placements and select the intended space, such as Home leaderboard. Read its format and desktop/mobile sizes.",
        "placement.webp",
        "A real configured placement: the stable key connects the record to a website slot.",
      ),
      step(
        "Request the matching creative",
        "Ask for PNG/JPEG/WebP at the listed dimensions, with rights, alt text and a click destination. Different desktop/mobile dimensions require separate files.",
      ),
      step(
        "Check Active and template support",
        "An inactive placement will not deliver. Creating a new row does not add a new slot to a webpage; a developer must connect its key in a template. Existing keys are locked against renaming.",
      ),
    ],
    result:
      "The intended inventory and file requirements are clear before quoting.",
  },
  campaigns: {
    title: "Set up a shared advertising campaign",
    goal: "Reserve time/share across one or more placements and prepare a campaign for approval.",
    steps: [
      step(
        "Create the flight and choose its model",
        "Open Advertising → Campaigns → Create new (or review a Requested record). Enter a clear Name, select Advertiser, assign the paying User, and choose Shared + Display. Use the company/contact/request fields to record the brief.",
        "shared-campaign.webp",
        "The training form starts with Shared and Display. The Demo checkbox is for instructional flights in local or explicitly enabled hosted demo environments.",
      ),
      step(
        "Add the placement allocations",
        "Upload rights-confirmed, exact-size PNG/JPEG/WebP files in Editorial → Media. For each Allocation choose the active Placement, a whole-number Share, and the Desktop Creative and Mobile Creative records. A 50 share is half of eligible placement opportunities over time.",
        "campaign-allocations.webp",
        "Each placement has its own allocation. The older singular Placement/Creative fields farther down are not the current multi-slot workflow.",
      ),
      step(
        "Set dates and the quote",
        "Choose the flight’s start/end, record the brief, and enter the Quoted Campaign Price ($) in dollars. Type 1250 for $1,250.00. The end is exclusive. Screenshots use UTC; confirm the UTC instant if your date picker displays browser-local time.",
        "campaign-approval.webp",
        "Type 1250 and press Tab to display $1,250.00. No payment is created.",
      ),
      step(
        "Approve the creative and campaign",
        "Enter the full safe Click URL, check Creative Approved after review and set Status to Approved, then Save. Capacity and dimensions are validated; a conflicting package is rejected.",
        "campaign-creative-approval.webp",
        "Check the landing page and creative before approval.",
      ),
      step(
        "Check delivery and lifecycle",
        "On staging, use the enabled mock examples to verify creative and delivery. Commercial delivery requires a verified paid Order and live advertising checkout is disabled on staging. In Advertising report, check the campaign’s eligibility, then confirm the scheduled placement and click destination on the public page when eligible. Paused stops delivery and retains inventory. Cancel and duplicate to change locked terms.",
      ),
    ],
    result:
      "Inventory is reserved and the campaign can deliver during its dates once all eligibility checks pass. Real checkout remains disabled in this build.",
  },
  "delivery-model": {
    title: "Configure an exclusive destination takeover",
    goal: "Reserve a destination’s takeover slots as one 100% package.",
    steps: [
      step(
        "Select Exclusive and Takeover",
        "Create a separate campaign for the advertiser. Select Delivery Model = Exclusive and Package Type = Takeover. Exclusive uses 100% even if a lower share was entered.",
        "takeover-model.webp",
        "Choose Exclusive and Takeover for the full package.",
      ),
      step(
        "Allocate every component",
        "Add all four allocations at 100%. Destination masthead is 970 × 250 desktop and 320 × 100 mobile. Destination left and right are each 160 × 600 desktop. Select a 320 × 100 mobile creative for each rail allocation; the site hides the rails on mobile. Destination middle is 970 × 90 desktop and 320 × 100 mobile. Use the exact dimensions shown on each Placement.",
      ),
      step(
        "Add an optional full-page background",
        "Choose Takeover background image from Media. Use a wide rights-confirmed image with artwork at the edges; editorial content covers the center. This decorative skin follows the selected campaign and has no separate impression or click counter. The protected example illustrates the four slots independently of live delivery.",
      ),
      step(
        "Choose the destination and approve",
        "Select the target Destination, add dates and the remaining quote/click/approval fields, then Save with Approved status after review. All component reservations succeed or fail together.",
        "takeover.webp",
        "Cape Cod illustrates the protected desktop preview.",
      ),
      step(
        "Review wide and narrow screens",
        "Open the destination page on a wide desktop to see both rails, the masthead, the middle banner and the optional background. Check the mobile masthead and middle banner at phone width, then check the click destination and report. Use the protected takeover example for a mock walkthrough.",
      ),
    ],
    result:
      "One eligible exclusive campaign supplies that destination’s takeover components during the booked dates.",
  },
  "start-here": {
    title: "Find the right tool", goal: "Start from the Payload dashboard.",
    steps: [
      step("Select a tile", "Open the field guide, delivery report or a protected preview.", "dashboard.webp"),
      step("Return to the workspace", "Use Admin tools in the sidebar or the Payload dashboard link above the tools menu."),
    ], result: "The menu shows the tools available to your role.",
  },
  publication: {
    title: "Review a draft", goal: "Keep a new article private during review.",
    steps: [
      step("Create the article", "Open Articles, choose Create new, add a title and path, and keep the status set to Draft.", "article-draft.webp"),
      step("Preview and publish", "Save first. Use Preview to check the page, then change the status to Published and save after approval."),
    ], result: "The story opens at its published path.",
  },
  media: {
    title: "Prepare artwork", goal: "Match each approved image to its placement.",
    steps: [
      step("Add an image", "Open Media and choose Create new. Select the file and describe the artwork in Alt.", "media-rights.webp"),
      step("Confirm rights", "Verify permission before checking Rights Confirmed. Save the desktop and mobile files separately."),
    ], result: "The two images can be selected in the campaign allocation.",
  },
  measurement: {
    title: "Export a delivery report", goal: "Separate client activity from internal tests.",
    steps: [
      step("Choose the activity", "Open Advertising delivery & schedule and choose Commercial campaigns only for clients.", "report.webp"),
      step("Check the period", "Refresh the report, verify the UTC window and compare the schedule with the delivery breakdown."),
      step("Export", "Select Download CSV. The file includes the selected activity type only."),
    ], result: "You have a report for this publication and period.",
  },
  "site-settings": {
    title: "Review design examples", goal: "Keep test delivery separate.",
    steps: [
      step("Inspect the setting", "Open Site Settings and check Show design examples. Only use it in a designated test environment.", "site-settings.webp"),
      step("Preview safely", "Use Advertising demo to practice without changing the switch or recording impressions."),
    ], result: "Practice does not affect paid inventory.",
  },
  users: {
    title: "Choose a staff role", goal: "Give staff only the access they need.",
    steps: [
      step("Review the account", "Check the staff member’s email before assigning a role.", "user-role.webp"),
      step("Confirm access", "Save the role and have the staff member sign in with their own account."),
    ], result: "The dashboard reflects the selected role.",
  },
};
