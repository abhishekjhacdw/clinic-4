Feature: FEAT-000 Scheduling Foundation
  The local preview lets staff verify that scheduling services start safely
  and that patients can navigate the preview without a mouse.

  @FEAT-000 @FAC-001
  Scenario: The local API reports that it is healthy
    Given the local scheduling API is running in the synthetic-only preview
    When I request its health status
    Then the API reports that it is healthy
    And the response contains only the health status, with no patient or service configuration details

  @FEAT-000 @FAC-001
  Scenario: The scheduling worker starts without the API
    Given the local scheduling API is stopped and no external services or real patient data are configured
    When I start the synthetic preview worker as a separate process
    Then the worker reports that it started and exits successfully
    And no jobs are run and no external services are contacted

  @FEAT-000 @FAC-002
  Scenario: Navigate both patient pages on a narrow screen
    Given I open Book a visit in a fresh browser session on a narrow screen
    Then the shared header, patient navigation, main content and footer fit without horizontal scrolling
    And only Book a visit is marked as the current page
    When I use the keyboard to activate the visible skip link
    Then focus moves to the main content
    When I use the keyboard to open Reschedule from the patient navigation
    Then only Reschedule is marked as the current page
    And keyboard focus is visible on the Reschedule a visit heading
    And the shared shell fits without horizontal scrolling
    When I switch from light to dark mode using the keyboard
    Then the shell changes to dark mode and focus stays visible on the theme control
    When I use the keyboard to return to Book a visit
    Then only Book a visit is marked as the current page
    And keyboard focus is visible on the Book a visit heading
    And the shared shell remains in dark mode without horizontal scrolling

  @FEAT-000 @FAC-002
  Scenario: Navigate both patient pages on a wide screen
    Given I open Book a visit in a fresh browser session on a wide screen
    Then the shared header, patient navigation, main content and footer fit without horizontal scrolling
    And only Book a visit is marked as the current page
    When I use the keyboard to activate the visible skip link
    Then focus moves to the main content
    When I use the keyboard to open Reschedule from the patient navigation
    Then only Reschedule is marked as the current page
    And keyboard focus is visible on the Reschedule a visit heading
    And the shared shell fits without horizontal scrolling
    When I switch from light to dark mode using the keyboard
    Then the shell changes to dark mode and focus stays visible on the theme control
    When I use the keyboard to return to Book a visit
    Then only Book a visit is marked as the current page
    And keyboard focus is visible on the Book a visit heading
    And the shared shell remains in dark mode without horizontal scrolling
