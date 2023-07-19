/*
 * projects.js — the single source of truth for the project list.
 *
 * Add or edit an entry in PROJECTS and both the projects page and its tag
 * filters update themselves. Fields:
 *
 *   title       string   project name, also used as the link label
 *   description string   one or two sentences, plain text
 *   tags        string[] lowercase tags used by the filter chips
 *   repo        string   repository URL (required)
 *   demo        string   live demo URL, or "" when there is none
 *   year        number   first public year, used for sorting newest first
 */
